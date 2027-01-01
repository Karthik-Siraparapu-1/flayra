const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, userController.getProfile);
router.put('/update', protect, userController.updateProfile);
router.put('/privacy', protect, userController.updatePrivacy);
router.post('/push-token', protect, userController.registerPushToken);
router.delete('/push-token', protect, userController.clearPushToken);
router.get('/connections', protect, userController.getConnections);
router.get('/catalog', protect, userController.getCampusCatalog);
router.get('/search/facets', protect, userController.getSearchFacets);
router.get('/search', protect, userController.searchUsers);
router.post('/:id/follow', protect, userController.toggleFollow);
router.get('/nearby', protect, userController.getNearbyUsers);
router.get('/rankings', protect, userController.getRankings);
router.get('/analytics', protect, userController.getProfileAnalytics);
router.post('/report', protect, userController.reportUser);
router.post('/block', protect, userController.blockUser);
router.delete('/account', protect, userController.deleteAccount);

module.exports = router;
