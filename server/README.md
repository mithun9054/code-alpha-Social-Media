# CodeAlpha_SocialMedia - Server

## Environment
Copy root `.env.example` to `server/.env` or export the env vars before starting.

Required:
- `MONGODB_URI`
- `JWT_SECRET`

## Setup
```bash
cd server
npm install
```

## Run (dev)
```bash
npm run dev
```

Server runs on `http://localhost:${PORT}` (default 5000).

## API Routes
- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/me`
- `/api/users/:id`
- `/api/users/:id/follow`
- `/api/users/:id/followers`
- `/api/users/:id/following`
- `/api/posts`
- `/api/posts/all`
- `/api/posts/:id`
- `/api/posts/:id/like`
- `/api/posts/:id/comments`

