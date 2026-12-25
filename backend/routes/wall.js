const express = require('express');
const router = express.Router();
const wallController = require('../controllers/wallController');
const { protect } = require('../middleware/authMiddleware');
const { limitDefault, limitStrict } = require('../middleware/RateLimitMiddleware');

router.use(protect);

router.get('/', limitDefault, wallController.getWallPosts);
router.get('/campuses', limitDefault, wallController.getCampuses);
router.get('/hashtags', limitDefault, wallController.getTrendingHashtags);
router.post('/', limitStrict, wallController.createWallPost);
router.post('/:id/upvote', limitDefault, wallController.toggleUpvote);
router.post('/:id/hype', limitDefault, wallController.toggleHype);
router.post('/:id/react', limitDefault, wallController.toggleReaction);
router.post('/:id/comment', limitStrict, wallController.addComment);
router.post('/:id/comments/:commentId/hype', limitDefault, wallController.toggleCommentHype);
router.post('/:id/report', limitStrict, wallController.reportWallPost);
router.delete('/:id', limitStrict, wallController.deleteWallPost);

module.exports = router;
