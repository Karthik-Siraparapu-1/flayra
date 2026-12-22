const HangoutPing = require('../models/HangoutPing');
const User = require('../models/User');
const SpatialService = require('../services/SpatialService');
const Match = require('../models/Match');

// 1. Broadcast a new Hangout Ping
exports.createPing = async (req, res) => {
  try {
    const { activityType, location, durationMinutes } = req.body;
    const userId = req.user.id; // from auth middleware

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Location should be { type: 'Point', coordinates: [lng, lat] }
    const pingLocation = location || user.location;

    const expiresAt = new Date(Date.now() + (durationMinutes || 30) * 60 * 1000);

    const ping = new HangoutPing({
      creator: userId,
      activityType,
      location: pingLocation,
      expiresAt
    });
    await ping.save();

    // Find nearby users to notify
    // Using spatial service (assuming radius 5km approx -> ~0.045 degrees)
    const nearbyPoints = SpatialService.queryNearby(pingLocation.coordinates[0], pingLocation.coordinates[1], 0.045, 0.045);
    
    const io = req.app.get('io');
    const nearbyUserIds = [...new Set(
      nearbyPoints
        .map(p => p.userData.userId.toString())
        .filter(id => id !== userId.toString())
    )];

    const payload = {
      pingId: ping._id,
      creator: {
        _id: user._id,
        firstName: user.firstName,
        profilePhotos: user.profilePhotos,
        age: user.age
      },
      activityType: ping.activityType,
      expiresAt: ping.expiresAt
    };

    // Emit only to nearby users' personal rooms (avoids leaking coordinates globally)
    nearbyUserIds.forEach(targetId => {
      io.to(`user_${targetId}`).emit('new_hangout_ping', payload);
    });

    res.status(201).json(ping);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error creating ping' });
  }
};

// 2. Respond to a Ping (Yes / No)
exports.respondToPing = async (req, res) => {
  try {
    const { pingId, response } = req.body; // response: 'yes' or 'no'
    const userId = req.user.id;

    const ping = await HangoutPing.findById(pingId);
    if (!ping) return res.status(404).json({ msg: 'Ping not found' });

    if (ping.status !== 'Active') {
      return res.status(400).json({ msg: 'Ping is no longer active' });
    }

    if (response === 'yes') {
      if (!ping.interestedUsers.includes(userId)) {
        ping.interestedUsers.push(userId);
        await ping.save();

        const user = await User.findById(userId);
        
        // Notify creator in their personal room
        const io = req.app.get('io');
        io.to(`user_${ping.creator}`).emit(`hangout_interest_${ping.creator}`, {
          pingId: ping._id,
          user: {
            _id: user._id,
            firstName: user.firstName,
            profilePhotos: user.profilePhotos,
            age: user.age
          }
        });
      }
    } else {
      if (!ping.rejectedUsers.includes(userId)) {
        ping.rejectedUsers.push(userId);
        await ping.save();
      }
    }

    res.json({ msg: 'Response recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error responding to ping' });
  }
};

// 3. Get my active pings and interested users
exports.getMyPings = async (req, res) => {
  try {
    const userId = req.user.id;
    const pings = await HangoutPing.find({ creator: userId, status: 'Active' })
                                   .populate('interestedUsers', 'firstName age profilePhotos bio')
                                   .sort({ createdAt: -1 });
    res.json(pings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error fetching pings' });
  }
};

// 4. Accept a user for the hangout
exports.acceptUser = async (req, res) => {
  try {
    const { pingId, acceptedUserId } = req.body;
    const userId = req.user.id;

    const ping = await HangoutPing.findById(pingId);
    if (!ping) return res.status(404).json({ msg: 'Ping not found' });

    if (ping.creator.toString() !== userId.toString()) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }

    if (ping.status !== 'Active') {
      return res.status(400).json({ msg: 'Ping is no longer active' });
    }

    ping.status = 'Matched';
    ping.matchedWith = acceptedUserId;
    await ping.save();

    // Create a Match to allow chatting
    const match = new Match({
      users: [userId, acceptedUserId],
    });
    await match.save();

    // Notify both users via their personal rooms
    const io = req.app.get('io');
    io.to(`user_${acceptedUserId}`).emit(`hangout_matched_${acceptedUserId}`, {
      pingId: ping._id,
      matchId: match._id,
      activityType: ping.activityType
    });
    
    io.to(`user_${userId}`).emit(`hangout_matched_${userId}`, {
      pingId: ping._id,
      matchId: match._id,
      activityType: ping.activityType
    });

    res.json({ ping, matchId: match._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error accepting user' });
  }
};
