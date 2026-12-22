const User = require('../models/User');
const BlindDateMatch = require('../models/BlindDateMatch');
const Report = require('../models/Report');
const recommendationService = require('../services/RecommendationService');
const crypto = require('crypto');

// Helper to generate verification codes
const generateCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();

exports.enroll = async (req, res) => {
    try {
        const { scope, answers, availability, preferredLocationTypes } = req.body;
        const user = await User.findById(req.user.id);

        if (user.isBannedFromBlindDate) {
            return res.status(403).json({ message: 'You are banned from using the Blind Date feature.' });
        }

        user.blindDateProfile = {
            isEnrolled: true,
            scope,
            answers,
            availability,
            preferredLocationTypes
        };

        await user.save();

        // Trigger background matching with error handling
        this.findMatch(user.id).catch(err => console.error('[BLIND_DATE] Matching error:', err));

        res.status(200).json({ message: 'Enrolled successfully. We are searching for your blind date!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getStatus = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const match = await BlindDateMatch.findOne({
            users: req.user.id,
            status: { $ne: 'Cancelled' }
        }).populate('users', 'firstName gender location university');

        if (match) {
            // Anonymize the other user for the response
            const otherUser = match.users.find(u => u._id.toString() !== req.user.id);
            const matchData = match.toObject();
            matchData.partner = {
                gender: otherUser.gender,
                university: otherUser.university,
                // Hide name and specific location until verification? 
                // Requirement says: "doesnt show the name or profile of opp user"
            };
            delete matchData.users;
            
            // Give the user their own verification code to share
            const isUserA = match.users[0]._id.toString() === req.user.id;
            matchData.myCode = isUserA ? match.verificationCodes.userA : match.verificationCodes.userB;
            
            return res.status(200).json({ status: 'Matched', match: matchData });
        }

        if (user.blindDateProfile.isEnrolled) {
            return res.status(200).json({ status: 'Searching' });
        }

        res.status(200).json({ status: 'NotEnrolled' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.findMatch = async (userId) => {
    const user = await User.findById(userId);
    if (!user || !user.blindDateProfile.isEnrolled) return;

    // Skip if user already has an active blind date match
    const existingActiveMatch = await BlindDateMatch.findOne({
        users: userId,
        status: { $in: ['Pending', 'Confirmed', 'ChangeRequested'] }
    });
    if (existingActiveMatch) return;

    // Exclude users who already have an active blind date match or past match with this user
    const blockedMatches = await BlindDateMatch.find({
        $or: [
            { status: { $in: ['Pending', 'Confirmed', 'ChangeRequested'] } },
            { users: userId }
        ]
    }).select('users');
    const excludedIds = new Set([userId.toString()]);
    blockedMatches.forEach(m => m.users.forEach(u => excludedIds.add(u.toString())));

    // Search for opposite gender
    const oppositeGender = user.gender === 'Male' ? 'Female' : 'Male';
    
    // Find potential candidates
    let query = {
        _id: { $nin: Array.from(excludedIds) },
        gender: oppositeGender,
        'blindDateProfile.isEnrolled': true,
        isBannedFromBlindDate: false
    };

    // Apply Scope
    if (user.blindDateProfile.scope === 'Local') {
        query.university = user.university;
    } else if (user.blindDateProfile.scope === 'National') {
        query.country = user.country;
    }

    const candidates = await User.find(query);
    
    let bestMatch = null;
    let highestSimilarity = 0;
    let overlapSlot = null;

    for (const candidate of candidates) {
        const similarity = recommendationService.calculateBlindDateSimilarity(
            user.blindDateProfile.answers,
            candidate.blindDateProfile.answers
        );

        const overlaps = recommendationService.findOverlap(
            user.blindDateProfile.availability,
            candidate.blindDateProfile.availability
        );

        if (overlaps.length > 0 && similarity > highestSimilarity) {
            highestSimilarity = similarity;
            bestMatch = candidate;
            overlapSlot = overlaps[0]; // Take the first available slot
        }
    }

    if (bestMatch && overlapSlot) {
        const userCoords = user.location?.coordinates || [0, 0];
        const matchCoords = bestMatch.location?.coordinates || [0, 0];
        const location = recommendationService.generateMeetingLocation(
            userCoords,
            matchCoords,
            [...(user.blindDateProfile.preferredLocationTypes || []), ...(bestMatch.blindDateProfile.preferredLocationTypes || [])]
        );

        const newMatch = new BlindDateMatch({
            users: [userId, bestMatch._id],
            location,
            scheduledAt: overlapSlot.start,
            verificationCodes: {
                userA: generateCode(),
                userB: generateCode()
            }
        });

        await newMatch.save();
    }
};

exports.requestChange = async (req, res) => {
    try {
        const { reason, suggestedTime } = req.body;
        const match = await BlindDateMatch.findOne({ users: req.user.id, status: 'Pending' });

        if (!match) return res.status(404).json({ message: 'Active match not found.' });

        match.status = 'ChangeRequested';
        match.requestedChangeBy = req.user.id;
        match.changeReason = reason;
        if (suggestedTime) match.scheduledAt = suggestedTime;

        await match.save();
        res.status(200).json({ message: 'Change requested. Your partner has been notified.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.confirmDate = async (req, res) => {
    try {
        const match = await BlindDateMatch.findOne({
            users: req.user.id,
            status: { $in: ['Pending', 'ChangeRequested'] }
        });
        if (!match) return res.status(404).json({ message: 'Match not found.' });

        if (!match.confirmedBy.some(id => id.toString() === req.user.id.toString())) {
            match.confirmedBy.push(req.user.id);
        }

        if (match.confirmedBy.length >= 2) {
            match.status = 'Confirmed';
        }
        await match.save();
        res.status(200).json({
            message: match.status === 'Confirmed'
                ? 'Date confirmed by both! See you there.'
                : 'Your confirmation is recorded. Waiting for your partner.',
            status: match.status
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyPartner = async (req, res) => {
    try {
        const { code } = req.body;
        const match = await BlindDateMatch.findOne({ users: req.user.id, status: 'Confirmed' });

        if (!match) return res.status(404).json({ message: 'Confirmed match not found.' });

        const isUserA = match.users[0].toString() === req.user.id;
        const expectedCode = isUserA ? match.verificationCodes.userB : match.verificationCodes.userA;

        if (code !== expectedCode) {
            return res.status(400).json({ message: 'Invalid verification code.' });
        }

        if (!match.verifiedBy.includes(req.user.id)) {
            match.verifiedBy.push(req.user.id);
        }

        if (match.verifiedBy.length === 2) {
            match.status = 'Completed';
        }

        await match.save();
        res.status(200).json({ 
            message: 'Verification successful!',
            isCompleted: match.status === 'Completed'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.reportUser = async (req, res) => {
    try {
        const { reason } = req.body;
        if (!reason || !reason.trim()) {
            return res.status(400).json({ message: 'A report reason is required.' });
        }

        const match = await BlindDateMatch.findOne({ users: req.user.id, status: { $ne: 'Cancelled' } });
        if (!match) return res.status(404).json({ message: 'Match not found.' });

        match.status = 'Cancelled';
        if (!match.reportedBy.some(id => id.toString() === req.user.id.toString())) {
            match.reportedBy.push(req.user.id);
        }
        match.reportReason = reason.trim();
        await match.save();

        // Queue a Report record for moderation review rather than auto-banning permanently
        const otherUserId = match.users.find(u => u.toString() !== req.user.id.toString());
        if (otherUserId) {
            await Report.create({
                reporterId: req.user.id,
                reportedUserId: otherUserId,
                reason: `[BlindDate] ${reason.trim()}`
            });
        }

        res.status(200).json({ message: 'Reported successfully. Match cancelled and sent for moderation review.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
