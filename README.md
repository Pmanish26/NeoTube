# NeoTube

A scalable full-stack video streaming platform built with the JavaScript MERN stack,
real-time features via Socket.IO, and Google Gemini for AI-powered summaries,
personalized recommendations, and semantic search.

## Tech stack

| Layer | Choices |
|---|---|
| Frontend | React 18, JavaScript (JSX), Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js, JavaScript |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens), Google OAuth (Sign in with Google) |
| Real-time | Socket.IO (live comments, viewer counts, subscription/upload notifications) |
| AI | Gemini API (`gemini-1.5-flash` + `text-embedding-004`) |
| Media | Cloudinary (video + image storage/CDN) |
| DevOps | Docker, Docker Compose, GitHub Actions CI/CD |

## Features

- **Authentication** — email/password with JWT access + refresh tokens in httpOnly
  cookies, plus Google OAuth sign-in
- **Video upload & streaming** — direct-to-Cloudinary upload with a progress bar,
  adaptive playback via HTML5 `<video>`
- **Playlists** — create, add/remove videos, public/private
- **Subscriptions** — subscribe/unsubscribe with live subscriber counts and real-time
  notifications
- **Comments** — threaded comments broadcast instantly to everyone watching the same
  video via Socket.IO
- **Watch history** — tracked per user, viewable and clearable
- **AI video summaries** — Gemini writes a short summary + auto-tags right after upload
- **AI personalized recommendations** — a "For You" feed re-ranked by Gemini based on
  a viewer's recent watch history
- **AI semantic search** — search queries are embedded with Gemini and matched against
  stored video embeddings by cosine similarity, so results match meaning, not just
  keywords

## Project structure

```
neotube/
├── backend/
│   ├── src/
│   │   ├── config/         # db, cloudinary, gemini client setup
│   │   ├── models/         # Mongoose schemas
│   │   ├── controllers/    # request handlers
│   │   ├── routes/         # Express routers
│   │   ├── middlewares/    # auth, error handling, multer, rate limiting
│   │   ├── services/       # cloudinary + gemini business logic
│   │   ├── sockets/        # Socket.IO server
│   │   ├── utils/          # ApiError, ApiResponse, asyncHandler, jwt
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # axios instance + API modules
│   │   ├── components/      # Navbar, Sidebar, VideoCard, CommentSection...
│   │   ├── context/         # AuthContext, SocketContext
│   │   ├── pages/           # Home, Watch, Upload, Channel, ForYou, Search...
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docker-compose.yml
├── .gitignore
└── .github/workflows/ci-cd.yml
```

## What you need before running it

1. **Node.js 20+** installed on your machine.
2. **MongoDB** — either running locally, or a free cluster on MongoDB Atlas.
3. **A Cloudinary account** (free tier works) — you'll need the cloud name, API key,
   and API secret from your Cloudinary dashboard.
4. **A Google Gemini API key** — generate one at Google AI Studio.
5. **A Google OAuth Client ID** — create one in Google Cloud Console (OAuth consent
   screen + Web application credentials) so "Sign in with Google" works. Add
   `http://localhost:5173` as an authorized JavaScript origin.

## How to run this project

### Step 1 — Get the project onto your machine
Download/extract this project folder anywhere on your computer, then open a terminal
inside the `neotube` folder.

### Step 2 — Configure and start the backend
```
cd backend
copy .env.example .env      (on Windows)
cp .env.example .env         (on Mac/Linux)
```
Open the new `.env` file and fill in your real values: `MONGODB_URI`,
`ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` (any long random strings work),
`GOOGLE_CLIENT_ID`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
`CLOUDINARY_API_SECRET`, and `GEMINI_API_KEY`.

Then install and run it:
```
npm install
npm run dev
```
The API will start on `http://localhost:5000`. Visit `http://localhost:5000/api/health`
in your browser — you should see `{"status":"ok"}`.

### Step 3 — Configure and start the frontend
Open a **second terminal** (leave the backend running), then:
```
cd frontend
copy .env.example .env      (on Windows)
cp .env.example .env         (on Mac/Linux)
```
Fill in `VITE_GOOGLE_CLIENT_ID` with the same Google OAuth Client ID from Step 2.
Then:
```
npm install
npm run dev
```
Open `http://localhost:5173` in your browser — the app should load.

### Step 4 (optional) — Run everything with Docker instead
If you'd rather not install Node.js locally, make sure Docker Desktop is running, fill
in `backend/.env` as described above, then from the `neotube` folder run:
```
docker compose up --build
```
CLOUDINARY_API_KEY=261362482321466
The frontend will be available at `http://localhost5173` and the backend at
`http://localhost:5000`.

### Step 5 — Try it out
- Register an account (or sign in with Google)
- Upload a short video — after it uploads, open it and you'll see an AI-generated
  summary and tags appear within a few seconds
- Try the search bar with a natural-language phrase (not just a keyword) to see
  semantic search in action
- Visit "For You" in the sidebar after watching a couple of videos to see personalized
  recommendations

## Deployment (CI/CD)

`.github/workflows/ci-cd.yml` runs automatically on every push to `main`:
1. Installs dependencies and sanity-checks both apps build correctly
2. Builds Docker images for the backend and frontend and pushes them to Docker Hub
3. Connects to your server over SSH and runs `docker compose pull && docker compose up -d`

To use this, add these secrets in your GitHub repository settings (Settings → Secrets
and variables → Actions): `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `DEPLOY_HOST`,
`DEPLOY_USER`, `DEPLOY_SSH_KEY`.

## Notes on scaling this further

- Add HLS transcoding (Cloudinary video transformations or ffmpeg) for adaptive
  bitrate streaming at larger scale
- Swap the in-memory cosine similarity search for a proper vector index (e.g. MongoDB
  Atlas Vector Search) once the video catalog grows large
- Add Redis for refresh-token/session caching and hot video metadata
- Add automated tests (Jest + Supertest for the backend, Vitest + Testing Library for
  the frontend)
