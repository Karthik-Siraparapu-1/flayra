const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { limitStrict, limitDefault } = require('../middleware/RateLimitMiddleware');
const { protect } = require('../middleware/authMiddleware');

// Username availability check
router.get('/check-username', limitDefault, authController.checkUsername);

// Signup flow
router.post('/signup', limitStrict, authController.requestSignupOTP);
router.post('/verify-otp', limitStrict, authController.verifyOTPAndSignup); // Creates user and returns JWT

// Login flow
router.post('/login', limitStrict, authController.requestLoginOTP);
router.post('/login/verify', limitStrict, authController.verifyLoginOTP); // Verifies OTP and returns JWT
router.post('/login/password', limitStrict, authController.loginWithPassword);

// Set / update password (authenticated)
router.post('/set-password', protect, limitStrict, authController.setPassword);

module.exports = router;
