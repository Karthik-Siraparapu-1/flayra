const User = require('../models/User');
const CrushhVote = require('../models/CrushhVote');
const mongoose = require('mongoose');

// Helper to determine the current semester
const getCurrentSemester = () => {
  const month = new Date().getMonth();
  const year = new Date().getFullYear();
  // Simple heuristic: Jan-Jun is Spring, Jul-Dec is Fall
  return month < 6 ? `Spring ${year}` : `Fall ${year}`;
};

// POST /crushh/vote
exports.voteCrushh = async (req, res) => {
  try {
    const { targetId } = req.body;
    const voterId = req.user._id;

    if (!targetId) return res.status(400).json({ error: 'Target user ID required' });
    if (voterId.toString() === targetId.toString()) {
      return res.status(400).json({ error: 'You cannot vote for yourself' });
    }

    const targetUser = await User.findById(targetId).select('gender');
    const voterUser = await User.findById(voterId).select('gender');

    if (!targetUser) return res.status(404).json({ error: 'Target user not found' });
    
    // Gender restriction
    if (voterUser.gender === targetUser.gender) {
      return res.status(400).json({ error: 'You can only vote for the opposite gender.' });
    }
    if ((voterUser.gender !== 'Male' && voterUser.gender !== 'Female') || 
        (targetUser.gender !== 'Male' && targetUser.gender !== 'Female')) {
      return res.status(400).json({ error: 'Crushh voting is only available between opposite genders (Male and Female).' });
    }

    const currentSemester = getCurrentSemester();

    // Check if vote already exists for this semester
    const existingVote = await CrushhVote.findOne({
      voter: voterId,
      target: targetId,
      semester: currentSemester
    });

    if (existingVote) {
      return res.status(400).json({ error: 'You have already voted for this user this semester' });
    }

    // Create the vote
    const newVote = new CrushhVote({
      voter: voterId,
      target: targetId,
      semester: currentSemester
    });
    await newVote.save();

    // Increment target user's crushhVotes
    await User.findByIdAndUpdate(targetId, {
      $inc: { crushhVotes: 1 }
    });

    res.status(201).json({ message: 'Crushh vote submitted anonymously!' });
  } catch (err) {
    console.error('Error submitting crushh vote:', err);
    res.status(500).json({ error: 'Server error submitting vote' });
  }
};

// GET /crushh/my-list
exports.getMyCrushhList = async (req, res) => {
  try {
    const voterId = req.user._id;
    
    // Fetch all votes by this user, populate the target's basic info
    const votes = await CrushhVote.find({ voter: voterId })
      .populate('target', 'firstName lastName nickname profilePhotos university branch age')
      .sort({ createdAt: -1 });

    const formattedList = votes.map(v => ({
      _id: v._id,
      targetUser: v.target,
      semester: v.semester,
      votedAt: v.createdAt
    }));

    res.json(formattedList);
  } catch (err) {
    console.error('Error fetching crushh list:', err);
    res.status(500).json({ error: 'Server error fetching crushh list' });
  }
};

// GET /crushh/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const { timeframe = 'all_time', filterType = 'global', filterValue } = req.query;
    
    // Base match criteria for User
    let matchStage = { crushhVotes: { $gt: 0 } };
    
    if (filterType === 'university' && filterValue) {
      matchStage.university = filterValue;
    } else if (filterType === 'state' && filterValue) {
      matchStage.state = filterValue;
    } else if (filterType === 'country' && filterValue) {
      matchStage.country = filterValue;
    }

    if (timeframe === 'current_semester') {
      const currentSemester = getCurrentSemester();
      // If we need semester-specific leaderboard, we should aggregate from CrushhVote
      // since User.crushhVotes is all-time.
      
      const aggregation = [
        { $match: { semester: currentSemester } },
        { $group: { _id: '$target', semesterVotes: { $sum: 1 } } },
        { $sort: { semesterVotes: -1 } },
        { $limit: 100 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
      ];

      // Add dynamic match stage for user details if filter applies
      if (Object.keys(matchStage).length > 1) { // more than just crushhVotes: $gt 0
        aggregation.push({
           $match: { 'user.university': matchStage.university, 'user.state': matchStage.state, 'user.country': matchStage.country } // simplified for demo
        });
        // Remove undefined keys
        aggregation[aggregation.length-1].$match = Object.fromEntries(Object.entries(aggregation[aggregation.length-1].$match).filter(([_, v]) => v != null));
      }

      aggregation.push({
        $project: {
          _id: '$user._id',
          firstName: '$user.firstName',
          lastName: '$user.lastName',
          nickname: '$user.nickname',
          gender: '$user.gender',
          profilePhotos: '$user.profilePhotos',
          university: '$user.university',
          crushhVotes: '$semesterVotes' // overriding with semester count
        }
      });

      const topUsers = await CrushhVote.aggregate(aggregation);
      return res.json(topUsers);
    } else {
      // All-time leaderboard based on User.crushhVotes
      const topUsers = await User.find(matchStage)
        .sort({ crushhVotes: -1 })
        .limit(100)
        .select('firstName lastName nickname gender profilePhotos university crushhVotes');
      
      return res.json(topUsers);
    }
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    res.status(500).json({ error: 'Server error fetching leaderboard' });
  }
};
