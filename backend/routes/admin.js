const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/adminMiddleware');
const adminController = require('../controllers/adminController');

router.use(requireAdmin);

router.get('/overview', adminController.getOverview);
router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/reports', adminController.listReports);
router.patch('/reports/:id', adminController.updateReportStatus);
router.get('/wall', adminController.listWallPosts);
router.delete('/wall/:id', adminController.deleteWallPost);
router.get('/audit', adminController.listAuditLogs);

module.exports = router;
