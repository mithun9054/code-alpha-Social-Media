const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('./lib/connectDB');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
// commentRoutes is deprecated in favor of /api/posts/:id/comments
// const commentRoutes = require('./routes/commentRoutes');


dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const app = express();
app.use(express.json());

// Basic CORS: allow local dev client
app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);



const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  });

