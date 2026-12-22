const Match = require('../models/Match');

exports.getMatches = async (req, res) => {
  try {
    const userId = req.user._id;
    const blockedSet = new Set((req.user.blockedUsers || []).map(id => id.toString()));

    // Find matches where user is involved
    const matches = await Match.find({ users: userId })
      .sort({ lastMessageTimestamp: -1 })
      .populate('users', 'firstName lastName profilePhotos blockedUsers');

    // Format for frontend (extract 'otherUser') and exclude blocked relationships
    const formattedMatches = matches
      .map(match => {
        const otherUser = match.users.find(u => u._id.toString() !== userId.toString());
        if (!otherUser) return null;
        const otherBlockedMe = (otherUser.blockedUsers || []).some(id => id.toString() === userId.toString());
        if (blockedSet.has(otherUser._id.toString()) || otherBlockedMe) return null;
        return {
          matchId: match._id,
          lastMessage: match.lastMessage,
          lastMessageTimestamp: match.lastMessageTimestamp,
          otherUser: {
            _id: otherUser._id,
            firstName: otherUser.firstName,
            lastName: otherUser.lastName,
            profilePhotos: otherUser.profilePhotos
          }
        };
      })
      .filter(Boolean);

    res.json(formattedMatches);
  } catch (err) {
    console.error('Error fetching matches:', err);
    res.status(500).json({ error: 'Server error fetching matches' });
  }
};
