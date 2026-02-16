# GeoTalk Comment System (MERN + Leaflet) For Understanding Purpose


GeoTalk is a basic MERN app that shows an OpenStreetMap map (via Leaflet) and a YouTube-style comment section below it.

This project is intentionally simple for demo and learning:
- No JWT
- No password hashing
- No auth middleware
- User session stored in `localStorage`

## Features

- Register and login
- Save logged-in user in `localStorage`
- Post comments for a location
- Upvote toggle on each comment
- Show comment author username using MongoDB reference + `populate`
- Show overall summary of comments:
- Total comments
- Total upvotes
- Unique users
- Top keywords
- Top contributors

## Map System (How It Works)

- Frontend uses `react-leaflet` + `leaflet`.
- Tiles come from OpenStreetMap:
- `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
- Default center is Pune:
- Latitude: `18.5204`
- Longitude: `73.8567`
- Default zoom is `13`.
- Map type is standard street map only (no satellite mode in this implementation).

Main map files:
- `frontend/src/components/LeafletMapView.jsx`
- `frontend/src/App.jsx`

## Comment System (How It Works)

### 1) Auth flow

- User registers or logs in from frontend.
- Backend checks DB using email + password (plain text for demo).
- Backend returns safe user object.
- Frontend stores user object in `localStorage` under key `user`.

### 2) Posting a comment

- Frontend reads `user._id` from `localStorage`.
- On submit, frontend sends:
- `locationId`
- `userId`
- `text`
- Backend validates data and creates a comment document.
- Comment stores `user` as Mongo `ObjectId` reference to `User`.

### 3) Fetching comments

- Frontend calls comments API by `locationId`.
- Backend queries comments and runs:
- `.populate("user", "username")`
- Response is normalized so UI can directly use `username`, `text`, and `upvotes`.

### 4) Upvote system

- Upvote API receives `commentId` and `userId`.
- Backend toggles upvote:
- If already upvoted by that user, remove vote.
- If not, add vote.
- `upvotes` count is incremented/decremented accordingly.

### 5) Comment summary

- Frontend calls summary endpoint for same `locationId`.
- Backend aggregates comment data and builds summary text + stats.
- Summary appears above the comment list.

## Tech Stack

- Frontend: React, Vite, Axios, Leaflet, React-Leaflet
- Backend: Node.js, Express
- Database: MongoDB + Mongoose

## Project Structure

- `backend/` Express API, models, controllers, routes
- `frontend/` React app with map/auth/comments UI

## API Endpoints

Auth:
- `POST /api/auth/register`
- `POST /api/auth/login`

Comments:
- `POST /api/comments/`
- `GET /api/comments/:locationId`
- `PATCH /api/comments/:id/upvote`
- `GET /api/comments/summary/:locationId`

Health:
- `GET /api/health`

## Data Models

### User

- `username: String`
- `email: String (unique)`
- `password: String` (plain text demo only)

### Comment

- `locationId: String`
- `user: ObjectId -> User`
- `text: String`
- `upvotes: Number`
- `upvotedBy: ObjectId[]`
- `timestamps`

## Run Locally

### 1) Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/commentdb
```

Start backend:

```bash
npm run dev
```

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Open:
- `http://localhost:5173`

## Notes

- This app is designed for demo and training purposes.
- For production, add:
- Password hashing (`bcrypt`)
- JWT auth + middleware
- Input sanitization
- Rate limiting
- Better error handling and tests
