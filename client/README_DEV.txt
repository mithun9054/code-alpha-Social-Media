Run in two terminals:

1) Server
cd server
npm install
set JWT_SECRET=replace_with_a_long_random_secret
set MONGODB_URI=mongodb://localhost:27017/codealpha_socialmedia
npm run dev

2) Client
cd client
npm install
set REACT_APP_API_BASE_URL=http://localhost:5000
npm start

