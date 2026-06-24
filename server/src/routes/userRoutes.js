const express = require('express');

const User = require('../models/User');
const Post = require('../models/Post');
const { authenticate } = require('../middleware/authMiddleware');

// NOTE: this router intentionally implements only the routes required by the spec.


const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl
  };
}

// GET /api/users/:id → profile + posts
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('_id name username email bio avatarUrl followers following');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ author: user._id })
      .sort({ createdAt: -1 })
      .populate('author', '_id name username avatarUrl');

    return res.json({
      user: sanitizeUser(user),
      posts: posts.map((p) => ({
        id: p._id,
        author: {
          id: p.author?._id,
          name: p.author?.name,
          username: p.author?.username,
          avatarUrl: p.author?.avatarUrl
        },
        content: p.content,
        imageUrl: p.imageUrl,
        likes: p.likes,
        createdAt: p.createdAt
      }))
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch profile' });
  }
});

// POST /api/users/:id/follow → toggle follow/unfollow
router.post('/:id/follow', authenticate, async (req, res) => {
  try {
    const targetId = req.params.id;
    const meId = req.user.id;

    if (meId.toString() === targetId.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const [me, target] = await Promise.all([
      User.findById(meId),
      User.findById(targetId)
    ]);

    if (!me || !target) return res.status(404).json({ message: 'User not found' });

    const isAlreadyFollowing = me.following.some((u) => u.toString() === targetId.toString());

    if (isAlreadyFollowing) {
      me.following = me.following.filter((u) => u.toString() !== targetId.toString());
      target.followers = target.followers.filter((u) => u.toString() !== meId.toString());
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
    }

    await Promise.all([me.save(), target.save()]);

    return res.json({
      following: !isAlreadyFollowing,
      followersCount: target.followers.length,
      followingCount: me.following.length
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to toggle follow' });
  }
});

// GET /api/users/:id/followers
router.get('/:id/followers', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('followers');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const followers = await User.find({ _id: { $in: user.followers } }).select('_id name username avatarUrl');
    return res.json({
      users: followers.map((u) => ({ id: u._id, name: u.name, username: u.username, avatarUrl: u.avatarUrl }))
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch followers' });
  }
});

// GET /api/users/:id/following
router.get('/:id/following', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('following');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const following = await User.find({ _id: { $in: user.following } }).select('_id name username avatarUrl');
    return res.json({
      users: following.map((u) => ({ id: u._id, name: u.name, username: u.username, avatarUrl: u.avatarUrl }))
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch following' });
  }
});

module.exports = router;

