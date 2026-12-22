const express = require('express');
const router = express.Router();
const hangoutController = require('../controllers/hangoutController');
const { protect: auth } = require('../middleware/authMiddleware');

// Broadcast a new ping
router.post('/ping', auth, hangoutController.createPing);

// Respond to an active ping (yes/no)
router.post('/respond', auth, hangoutController.respondToPing);

// Get my active pings
router.get('/my-pings', auth, hangoutController.getMyPings);

// Accept a user to match
router.post('/accept', auth, hangoutController.acceptUser);

module.exports = router;
