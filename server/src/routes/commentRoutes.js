// Kept for route structure compatibility.
// Comment operations are implemented under /api/posts/:id/comments as requested.

const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  return res.status(404).json({ message: 'Use /api/posts/:id/comments' });
});

module.exports = router;

