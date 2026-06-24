const express = require('express');

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

function toPostDTO(post) {
  return {
    id: post._id,
    author: post.author
      ? { id: post.author._id, name: post.author.name, username: post.author.username, avatarUrl: post.author.avatarUrl }
      : undefined,
    content: post.content,
    imageUrl: post.imageUrl,
    likesCount: post.likes?.length || 0,
    createdAt: post.createdAt
  };
}

// GET /api/posts → feed (followed users + own)
router.get('/', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // For guests, return all posts newest (fallback)
      const posts = await Post.find({})
        .populate('author', '_id name username avatarUrl')
        .sort({ createdAt: -1 });
      return res.json({ posts: posts.map(toPostDTO) });
    }

    const token = authHeader.slice('Bearer '.length);
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const me = await User.findById(decoded.id).select('following');
    if (!me) return res.status(404).json({ message: 'User not found' });

    const authorIds = [...me.following, decoded.id];

    const posts = await Post.find({ author: { $in: authorIds } })
      .populate('author', '_id name username avatarUrl')
      .sort({ createdAt: -1 });

    return res.json({ posts: posts.map(toPostDTO) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch feed' });
  }
});

// GET /api/posts/all → all posts for explore
router.get('/all', async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate('author', '_id name username avatarUrl')
      .sort({ createdAt: -1 });

    return res.json({ posts: posts.map(toPostDTO) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch posts' });
  }
});

// POST /api/posts → create
router.post('/', authenticate, async (req, res) => {
  try {
    const { content, imageUrl } = req.body;
    if (!content) return res.status(400).json({ message: 'content is required' });

    const post = await Post.create({ author: req.user.id, content, ...(imageUrl ? { imageUrl } : {}) });
    const populated = await post.populate('author', '_id name username avatarUrl');

    return res.status(201).json({ post: toPostDTO(populated) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to create post' });
  }
});

// DELETE /api/posts/:id → delete own
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    await post.deleteOne();
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to delete post' });
  }
});

// POST /api/posts/:id/like → toggle like
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const alreadyLiked = post.likes.some((u) => u.toString() === req.user.id.toString());

    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u.toString() !== req.user.id.toString());
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();

    return res.json({
      liked: !alreadyLiked,
      likesCount: post.likes.length
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to toggle like' });
  }
});

// GET /api/posts/:id/comments → comments
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', '_id name username avatarUrl')
      .sort({ createdAt: -1 });

    return res.json({
      comments: comments.map((c) => ({
        id: c._id,
        post: c.post,
        author: {
          id: c.author?._id,
          name: c.author?.name,
          username: c.author?.username,
          avatarUrl: c.author?.avatarUrl
        },
        text: c.text,
        createdAt: c.createdAt
      }))
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch comments' });
  }
});

// POST /api/posts/:id/comments → add comment
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text is required' });

    // ensure post exists
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = await Comment.create({ post: post._id, author: req.user.id, text });
    const populated = await comment.populate('author', '_id name username avatarUrl');

    return res.status(201).json({
      comment: {
        id: populated._id,
        post: populated.post,
        author: {
          id: populated.author?._id,
          name: populated.author?.name,
          username: populated.author?.username,
          avatarUrl: populated.author?.avatarUrl
        },
        text: populated.text,
        createdAt: populated.createdAt
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to create comment' });
  }
});

module.exports = router;

