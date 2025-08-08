const Post = require('../model/post');
const User = require('../model/user');
const fs = require('fs');
const cloudinary = require('../services/cloudinary');


exports.createPost = async (req, res) => {
  try {
    const userid = req.user._id;
    console.log('createPost userid = ', userid);

    const { comment, location } = req.body;
    console.log('comment =', comment);
    console.log('location =', location);

    if ((!comment || comment.trim() === '') || (!location || location.trim() === '')) {
      return res.status(400).json({
        message: "At least one field (comment or location) must be provided."
      });
    }
    let imageUrl;

    // Handle image upload (from multer middleware)
    if (req.file) {
      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'user_post',
        use_filename: true,
        unique_filename: false,
      });

      // Save the Cloudinary secure URL
      imageUrl = result.secure_url;

      // Remove temp file after upload
      fs.unlinkSync(req.file.path);
    }

    const newPost = await Post({
      image: imageUrl,
      comment: comment,
      location: location,
      userId: userid
    })
    newPost.save();
    console.log('newPost = ', newPost);

    //update the post number 
    let user = await User.findOne({ _id: userid });
    console.log('before update user = ', user);
    if (!user) {
      return res.status(404).send('User not found');
    }
    user.posts = Number(user.posts + 1);
    await user.save();
    console.log('Updated user:', user);

    res.status(200).json({
      message: 'Post created successfully',
      newPost,
    });

  }
  catch (err) {
    console.error('Error creating new post:', err);
    res.status(500).json({ message: 'An error occurred while creating new post', error: err })
  }
};

exports.getPosts = async (req, res) => {
  try {
    const userid = req.user._id;
    console.log('getPosts userid = ', userid);

    let allPostData = await Post.find({ userId: userid });
    console.log('allPostData:', allPostData);

    res.status(200).json({
      message: 'data fetched successfully',
      allPostData,
    });

  }
  catch (err) {
    console.error('Error getPosts:', err);
    res.status(500).json({ message: 'An error occurred get Postst', error: err })
  }
};


exports.getSingleUserPost = async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log('getSingleUserPost userId = ', userId);

    let singlePostData = await Post.find({ userId: userId });
    console.log('singlePostData:', singlePostData);

    res.status(200).json({
      message: 'data fetched successfully',
      singlePostData,
    });

  }
  catch (err) {
    console.error('Error getPosts:', err);
    res.status(500).json({ message: 'An error occurred get Single Post data.', error: err })
  }
};


exports.getAllPostsFeed = async (req, res) => {
  try {
    const userid = req.user._id;
    console.log('getAllPostsFeed userid = ', userid);

    let allPostFeedData = await Post.find({ userId: { $ne: userid } })
      .populate("userId", 'fullName isDeleted')   // populate post owner
      .populate("commentsByUser.userId", 'fullName')  // populate commenter
      .lean();
    // console.log('allPostFeedData:', allPostFeedData);

    const postsWithLiked = allPostFeedData.map(p => ({
      ...p,
      liked: Array.isArray(p.likedBy) &&
        p.likedBy.some(id => id.toString() === userid)
    }));
    console.log('postsWithLiked:', postsWithLiked);

    res.status(200).json({
      message: 'data fetched successfully',
      postsWithLiked,
    });

  }
  catch (err) {
    console.error('Error getPosts:', err);
    res.status(500).json({ message: 'An error occurred get Postst', error: err })
  }
};


exports.likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user?._id;
    console.log('likePost  userid = ', userId);
    console.log('postId:', postId);

    const existingPost = await Post.findById(postId);
    if (!existingPost) {
      return res.status(404).json({ message: 'Post not found' });
    }
    console.log('existingPost:', existingPost);

    const alreadyLiked = existingPost.likedBy.some(id => id.toString() === userId.toString());
    console.log('alreadyLiked:', alreadyLiked);

    if (alreadyLiked) {
      return res.status(400).json({ message: 'Already liked' });
    }

    existingPost.likes += 1;
    existingPost.likedBy.push(userId);
    await existingPost.save();

    console.log('updated post:', existingPost);

    return res.status(200).json({
      message: 'Post liked successfully',
      likes: existingPost.likes
    });

  } catch (err) {
    console.error('updatePostLike error:', err);
    res.status(500).json({ message: 'Could not like post' });
  }
};

exports.unlikePost = async (req, res) => {
  const { id: postId } = req.params;
  const userId = req.user._id;
  console.log('unlikePost  userid = ', userId);
  console.log('postId:', postId);

  const post = await Post.findOneAndUpdate(
    { _id: postId, likedBy: userId },                  // only if liked
    { $inc: { likes: -1 }, $pull: { likedBy: userId } },
    { new: true }
  );
  if (!post) return res.status(400).json({ message: 'Not yet liked' });

  res.json({ message: 'post unliked successfully', likes: post.likes });
};


exports.addCommentToPost = async (req, res) => {
  console.log('Received request to add comment.');

  try {
    const { postId } = req.params; // postId from URL params
    const { comment } = req.body; // userId and comment from request body
    let userId = req.user._id;

    console.log('Request Data:', { postId, userId, comment });

    if (!userId || !comment) {
      console.warn('Missing userId or comment in request.');
      return res.status(400).json({ message: 'userId and comment are required.' });
    }

    // Find the post
    const post = await Post.findById(postId);

    if (!post) {
      console.warn(`Post not found with ID: ${postId}`);
      return res.status(404).json({ message: 'Post not found.' });
    }

    console.log('Post found. Adding comment...');

    // Push the new comment
    post.commentsByUser.push({
      userId,
      comment,
    });

    // Save the updated post
    await post.save();

    console.log('Comment saved successfully on post:', postId);

    res.status(200).json({ message: 'Comment added successfully.', post });
  } catch (error) {
    console.error('Error adding comment:', error.message);
    res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
};




