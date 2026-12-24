const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const { limitDefault, limitStrict } = require('../middleware/RateLimitMiddleware');

router.use(protect);

router.get('/', limitDefault, postController.getPosts);
router.post('/', limitStrict, postController.createPost);
router.post('/:id/like', limitDefault, postController.toggleLike);
router.post('/:id/comment', limitStrict, postController.addComment);
router.post('/:id/view', limitDefault, postController.recordView);
router.post('/:id/share', limitDefault, postController.recordShare);
router.delete('/:id', limitStrict, postController.deletePost);

module.exports = router;
