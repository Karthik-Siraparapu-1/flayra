const express = require('express');
const router = express.Router();
const crushhController = require('../controllers/crushhController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/vote', crushhController.voteCrushh);
router.get('/my-list', crushhController.getMyCrushhList);
router.get('/leaderboard', crushhController.getLeaderboard);

module.exports = router;
