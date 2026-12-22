const express = require('express');
const router = express.Router();
const blindDateController = require('../controllers/blindDateController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/enroll', blindDateController.enroll);
router.get('/status', blindDateController.getStatus);
router.post('/request-change', blindDateController.requestChange);
router.post('/confirm', blindDateController.confirmDate);
router.post('/verify', blindDateController.verifyPartner);
router.post('/report', blindDateController.reportUser);

module.exports = router;
