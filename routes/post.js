const express = require('express');
const multer = require('multer');
const authUser = require('../middleware/authUser');
const upload = multer({ dest: 'uploads/' });
const router = express.Router();

const postController = require('../controller/post');

router.get('/getAll', authUser, postController.getPosts);

router.get('/getAllPostsForFeed', authUser, postController.getAllPostsFeed);

router.get('/:userId', authUser, postController.getSingleUserPost);

router.post("/createPost", upload.single('image'), authUser, postController.createPost);

router.post('/:id/like', authUser, postController.likePost);

router.delete('/:id/like', authUser, postController.unlikePost);

router.post('/:postId/comments',authUser, postController.addCommentToPost);

// router.delete('/:id', authUser, postController.deletePost);

module.exports = router;