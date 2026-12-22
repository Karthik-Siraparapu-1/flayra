# Flayra

A campus-exclusive social discovery and community platform built for university students (`.edu`, `.ac.in`, `.edu.in`).

---

## Features

- **Verified Campus Auth:** Passwordless email OTP signup/login restricted to university domains, backed by JWT authentication.
- **Discover & Swiping:** Smart profile ranking using Aura Chemistry (intent, aura compatibility, Jaccard interest similarity, bio cosine similarity) plus Bloom filter swipe exclusion and mutual-connection counts.
- **Real-Time Chat & Match Flow:** 1-on-1 match messaging over authenticated Socket.IO rooms with typing indicators, persisted read receipts, and push notifications.
- **Campus Reels:** Short-form video feed with likes, hybrid discovery ranking, nightly ranking score updates (`node-cron`), and Cloudinary uploads.
- **Communities & Voice Stages:** University-scoped or open communities with real-time group chat, live voice stage signaling, and recording libraries.
- **Campus Map & Hangout Pings:** In-memory QuadTree spatial discovery and targeted real-time hangout pings emitted only to nearby users.
- **Blind Date:** Anonymous compatibility matching by questionnaire + availability overlap, mutual confirmation, midpoint venue suggestions, code-based partner verification, and moderation reporting.
- **Crushh:** Anonymous semester-based crush voting, private crush list, and university/state/country/global leaderboards.
- **Random Video Calls:** Peer-to-peer WebRTC signaling over authenticated Socket.IO with optional TURN server configuration.

---

## Repository Structure

```text
.
├── .github/workflows/   # CI/CD pipelines (backend-ci.yml, frontend-ci.yml)
├── backend/             # Express 5 + MongoDB (Mongoose) + Socket.IO API
│   ├── config/          # Database & Cloudinary setup
│   ├── controllers/     # Route handlers
│   ├── middleware/      # JWT auth & token-bucket rate limiting
│   ├── models/          # 14 Mongoose schemas
│   ├── routes/          # 12 REST route groups
│   ├── services/        # Recommendations, Bloom filter, QuadTree, safety, email, cron
│   ├── sockets/         # Authenticated Socket.IO events & WebRTC signaling
│   └── tests/           # Built-in Node test suite
└── frontend/            # Expo 54 / React Native 0.81 mobile & web client
    └── src/
        ├── components/  # Royal Obsidian & Gold UI kit, overlays, HangoutRadar
        ├── config/      # Axios API client, constants, Cloudinary config
        ├── navigation/  # Auth, tabs, chat, and community navigators
        ├── screens/     # Auth & main feature screens (+ web variants)
        ├── services/    # Socket, sound, and haptic services
        ├── store/       # Zustand auth store
        └── theme/       # Design tokens
```

> **Note:** An early v2 monorepo rewrite scaffold (`apps/`, `packages/`, `services/`, `docs/`) is parked on the `feat/v2-monorepo-scaffold` branch to keep `main` focused on the active app.

---

## Tech Stack

- **Backend:** Node.js 20+, Express 5, MongoDB / Mongoose 9, Socket.IO 4, Cloudinary, Nodemailer, OneSignal, `node-cron`
- **Frontend:** React Native 0.81, Expo 54, React Navigation 7, Zustand 5, Axios, Socket.IO Client, Moti / Reanimated, `react-native-webrtc`, `react-native-maps`
- **Testing & CI:** Node built-in test runner (`node:test`), ESLint, GitHub Actions

---

## Getting Started

### Prerequisites
- Node.js `>= 18` (Node 20 recommended)
- MongoDB connection URI
- Cloudinary account (for photo/video uploads)
- SMTP credentials (for OTP emails)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:
- `PORT` (defaults to `5001`)
- `MONGO_URI`
- `JWT_SECRET` (required in production)
- `ALLOWED_ORIGINS` (optional comma-separated CORS allowlist; defaults to `*` for dev)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`
- `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY` (optional push notifications)

Run the server, tests, and lint:

```bash
npm run dev     # Start with nodemon on port 5001
npm test        # Run backend unit & controller tests
npm run lint    # Run ESLint
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Fill in `frontend/.env`:
- `EXPO_PUBLIC_API_URL` (defaults to `http://localhost:5001` or `http://10.0.2.2:5001` on Android emulator)
- `EXPO_PUBLIC_CHAT_SECRET`
- `EXPO_PUBLIC_TURN_URL`, `EXPO_PUBLIC_TURN_USERNAME`, `EXPO_PUBLIC_TURN_CREDENTIAL` (optional, for WebRTC calls across strict NATs)

Start the Expo app:

```bash
npm start          # Expo dev server
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # Web preview
```

---

## API Overview

| Base Path | Description |
| :--- | :--- |
| `/auth` | University email OTP signup, login, and JWT issuance (rate-limited) |
| `/user` | Profile read/update, nearby users (QuadTree), rankings, analytics, reports |
| `/users` | Ranked discover feed (`mode`, `genderPref`, `minAge`, `maxAge`, `intent`) |
| `/swipe` | Left/right swipes and mutual match creation (rate-limited) |
| `/match` | User matches list |
| `/message` | Match chat history |
| `/reels` | Reel upload (multipart or Cloudinary `videoUrl`), ranked feed, likes |
| `/community` | Create/list/join/leave communities & message history |
| `/recording` | Community voice stage recording metadata |
| `/blind-date` | Enroll, status, change request, mutual confirm, verify, report |
| `/crushh` | Anonymous crush voting, personal list, leaderboards |
| `/hangout` | Broadcast, respond, list active pings, and accept hangout matches |

---

## CI/CD

- **`backend-ci.yml`:** Installs dependencies, runs `npm run lint` and `npm test` on Node 20, and triggers the Render deploy hook on `main`.
- **`frontend-ci.yml`:** Installs dependencies, runs `npm run lint`, and builds the Android preview APK via EAS on pushes to `main`.
