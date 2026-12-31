<div align="center">

<img src="assets/readme/hero-banner.jpg" alt="Flayra — Campus Social Discovery" width="100%" />

# FLAYRA

**The verified campus social discovery & community platform for university students.**  
Built exclusively for `.edu`, `.ac.in`, and `.edu.in` campuses.

<p>
  <img src="https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5-070709?style=for-the-badge&logo=express&logoColor=D4AF37" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Socket.IO-4-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/Expo-54%20%7C%20RN%200.81-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 54" />
  <img src="https://img.shields.io/badge/Tests-19%2F19%20Passing-10B981?style=for-the-badge" alt="Tests Passing" />
  <a href="https://flayra.onrender.com"><img src="https://img.shields.io/badge/API-Live%20on%20Render-8B5CF6?style=for-the-badge&logo=render&logoColor=white" alt="Live API" /></a>
</p>

[Live API](https://flayra.onrender.com) • [Features](#-features) • [Showcase](#-product-showcase) • [Architecture](#-system-architecture) • [Workflows](#-core-workflows) • [Setup](#-getting-started) • [API](#-api-overview)

</div>

---

## ✨ Product Showcase

<div align="center">
  <img src="assets/readme/app-showcase.jpg" alt="Flayra mobile experience — Discover cards, Real-Time Chat, and Campus Hangout Radar" width="100%" />
</div>

<br />

| Key Experience | What Makes It Stand Out |
| :--- | :--- |
| 🔐 **Verified Campus Auth** | Passwordless university-email OTP login (`.edu`, `.ac.in`, `.edu.in`) + optional password login, JWT sessions & strict rate limiting. |
| 🔥 **Pulse (Discover & Aura Chemistry)** | Ranks students using `O(n)` cosine similarity, intent alignment, aura energy & Jaccard interests — with search, College/Branch/Class filters & Bloom filter acceleration. |
| 💬 **Whispers (Real-Time Chat)** | Authenticated Socket.IO rooms with `@mentions`, typing indicators, persisted MongoDB read receipts & push notifications. |
| 🎬 **Flicks (Campus Reels)** | Short-form video feed with Cloudinary uploads, 2-column Creator Studio, likes, hybrid ranking & nightly `node-cron` scoring. |
| 📣 **Echo Wall (Campus Wall)** | Scoped anonymous campus wall (post only in your own college, react/hype across colleges) with hashtags, `@mentions` & strict non-abuse filtering. |
| 🖼️ **Vibes Feed** | Clean, ad-free campus photo/video gallery integrated directly in your profile with privacy controls, likes, comments & delete. |
| 🏛️ **Circles & Voice Stages** | University-scoped or open groups with live chat, WebRTC voice stages, and recording libraries. |
| 📚 **Campus Catalog** | Personalized directory grouping students by **My Campus**, **My Class**, **My Gang** & **All Colleges** via optional enrollment ID. |
| 📍 **Orbit (Hangout Pings & Radar)** | OpenStreetMap-backed map + worldwide QuadTree spatial indexing broadcasts hangout pings **only to nearby users' private rooms**. |
| 🎭 **Veil Date (Blind Date)** | Anonymous matching by questionnaire & availability overlap, **mutual confirmation**, midpoint venues, code verification & moderation review. |
| 👑 **Crownboard (Crushh Hall of Fame)** | Anonymous semester-based crush voting, private crush list, boost modal & university / state / country / global leaderboards. |
| 📹 **Spark Live (Random Video Calls)** | Authenticated WebRTC queue & signaling with optional TURN server support for strict NAT networks. |

---

## 🌐 Live Deployment

| Service | URL | Status |
| :--- | :--- | :--- |
| **Backend API (REST + Socket.IO)** | [`https://flayra.onrender.com`](https://flayra.onrender.com) | ✅ Live on Render (MongoDB Atlas connected) |
| **Android APK (EAS Preview)** | Built via `eas build --platform android --profile preview` | 📦 Ready to build |

> **Note:** Opening `https://flayra.onrender.com` in a browser shows `Flayra API is running...` because it serves the backend REST & Socket.IO API. The frontend UI runs via Expo (Web / Android APK / iOS).

---

## 🎨 Visual Identity — Electric Violet & Rose Mist

Designed with **Electric Violet (`#8B5CF6`)** and **Rose Mist (`#F43F5E`)** on `#0D0B14` (Dark) / `#FAF9FE` (Light), featuring a **curved S-wave hover-expandable desktop sidebar**, glowing mode rings, and smooth page transitions.

Real artwork shipped inside [`frontend/assets/images/`](frontend/assets/images/):

<table>
  <tr>
    <td align="center" width="50%">
      <img src="frontend/assets/images/splash_screen_bg.jpg" alt="Flayra Royal Splash" height="260" /><br />
      <sub><b>Splash &amp; Brand Identity</b> — Royal Obsidian &amp; Gold Crown</sub>
    </td>
    <td align="center" width="50%">
      <img src="frontend/assets/images/leaderboard_bg.jpg" alt="Flayra Crushh &amp; Rankings Podium" height="260" /><br />
      <sub><b>Crushh Hall of Fame</b> — Campus &amp; Global Podium</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="frontend/assets/images/discover_hero_bg.jpg" alt="Flayra Discover Backdrop" height="220" /><br />
      <sub><b>Discover Surface</b> — Velvet Rose &amp; Champagne Bokeh</sub>
    </td>
    <td align="center" width="50%">
      <img src="frontend/assets/images/chat_lounge_bg.jpg" alt="Flayra Chat Lounge Backdrop" height="220" /><br />
      <sub><b>Chat Lounge</b> — Ambient Late-Night Theme</sub>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph Client["📱 Client Layer (Expo 54 / RN 0.81)"]
        APP["iOS / Android / Web App"]
        STORE["Zustand Auth Store"]
        AXIOS["Axios Client (JWT Interceptor)"]
        SOCKC["Socket.IO Client (Auth Token)"]
        APP --> STORE
        APP --> AXIOS
        APP --> SOCKC
    end

    subgraph API["⚙️ Backend Layer (Express 5 + Socket.IO 4)"]
        REST["12 REST Route Groups"]
        AUTHMW["JWT Auth + Rate Limiter"]
        IO["Authenticated Socket.IO Server"]
        REST --> AUTHMW
        IO --> AUTHMW
    end

    subgraph Core["🧠 Intelligence & Safety Services"]
        REC["Aura Chemistry & Blind Date"]
        BLOOM["Bloom Filter (Swipe Exclusion)"]
        QT["QuadTree (Spatial Discovery)"]
        SAFE["Trie + Regex Safety Filter"]
        CRON["Cron Jobs (Reel Ranking)"]
    end

    subgraph Infra["☁️ Data & External Services"]
        MONGO[("MongoDB / Mongoose")]
        CLOUD["Cloudinary (Photos & Reels)"]
        SMTP["SMTP (OTP & Welcome Email)"]
        ONE["OneSignal (Push Alerts)"]
        TURN["STUN / TURN (WebRTC)"]
    end

    AXIOS --> REST
    SOCKC <--> IO
    REST --> Core
    IO --> Core
    Core --> MONGO
    REST --> MONGO
    APP -.-> CLOUD
    REST --> CLOUD
    REST --> SMTP
    REST --> ONE
    APP -.-> TURN
```

---

## 🔄 Core Workflows

### 1. Verified Campus Onboarding & Auth

```mermaid
sequenceDiagram
    actor Student
    participant App as Expo App
    participant API as Express Auth API
    participant Mail as SMTP Email
    participant DB as MongoDB
    participant WS as Socket.IO

    Student->>App: Enter university email (.edu / .ac.in)
    App->>API: POST /auth/signup
    API->>DB: Store 6-digit OTP (TTL)
    API->>Mail: Send branded OTP email
    Mail-->>Student: Receive OTP code
    Student->>App: Submit OTP
    App->>API: POST /auth/verify-otp
    API->>DB: Verify OTP & create User
    API-->>App: Return JWT + User (profileCompleted: false)
    App->>Student: Route to ProfileSetupScreen
    Student->>App: Complete profile details
    App->>API: PUT /user/update (profileCompleted: true)
    API->>DB: Save profile & update QuadTree
    App->>WS: Connect with JWT handshake auth
    WS-->>App: Join personal room user_<id>
```

### 2. Discover, Swipe & Match-to-Chat Pipeline

```mermaid
flowchart TD
    A["GET /users (mode, genderPref, age, intent)"] --> B["Check Discover Cache (TTL 5m)"]
    B --> C["Exclude Self & Previous Swipes"]
    C --> D["Bloom Filter Second-Pass Check"]
    D --> E["Aura Chemistry Ranking (Intent + Aura + Interests + Bio)"]
    E --> F["Attach Mutual Connection Counts"]
    F --> G["Render Swipe Deck"]
    G --> H{"Swipe Action"}
    H -->|Left| I["POST /swipe (type: left) + Add to Bloom Filter"]
    H -->|Right| J["POST /swipe (type: right) + Check Mutual"]
    J -->|Mutual Match| K["Create Match + Emit match_created Event"]
    K --> L["Join Authenticated Socket Room & Chat"]
    L --> M["Persist Messages + Read Receipts in MongoDB"]
```

### 3. Blind Date Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Searching: POST /blind-date/enroll
    Searching --> Pending: Compatibility + Availability Overlap Found
    Pending --> ChangeRequested: POST /blind-date/request-change
    ChangeRequested --> Pending: Updated Time Accepted
    Pending --> Confirmed: Both Users Call POST /blind-date/confirm
    Confirmed --> Completed: Both Verify Partner Codes
    Pending --> Cancelled: POST /blind-date/report (Creates Moderation Report)
    Confirmed --> Cancelled: POST /blind-date/report (Creates Moderation Report)
    Completed --> [*]
    Cancelled --> [*]
```

### 4. Targeted Hangout Pings (Privacy-First)

```mermaid
flowchart LR
    U1["Creator Posts Ping (POST /hangout/ping)"] --> QT["QuadTree Query (5 km Radius)"]
    QT --> R1["Emit to user_<nearbyId> Rooms ONLY (No Coordinates Leaked)"]
    R1 --> RADAR["Global HangoutRadar Banner"]
    RADAR -->|I'm Down| RESP["POST /hangout/respond (yes)"]
    RESP --> NOTIFY["Notify Creator Room (hangout_interest_<id>)"]
    NOTIFY --> ACC["Creator Accepts (POST /hangout/accept)"]
    ACC --> MATCH["Create Match & Open Chat"]
```

---

## 🚦 CI/CD Pipeline

```mermaid
flowchart LR
    PUSH["Push / PR to main"] --> BE_CI["Backend CI (Node 20)"]
    PUSH --> FE_CI["Frontend CI (Node 18)"]

    subgraph BE["backend-ci.yml"]
        BE_CI --> BE_LINT["npm run lint (ESLint)"]
        BE_LINT --> BE_TEST["npm test (node:test — 15/15)"]
        BE_TEST --> BE_DEPLOY["Trigger Render Deploy (main only)"]
    end

    subgraph FE["frontend-ci.yml"]
        FE_CI --> FE_LINT["npm run lint (Expo ESLint)"]
        FE_LINT --> FE_BUILD["EAS Build Android Preview APK (main only)"]
    end
```

---

<div align="center">
  <img src="assets/readme/campus-vibe.jpg" alt="University students connecting on campus at twilight" width="100%" />
  <br />
  <sub><i>Built to turn campus life into real connections.</i></sub>
</div>

---

## 📁 Repository Structure

```text
.
├── .github/workflows/   # CI/CD pipelines (backend-ci.yml, frontend-ci.yml)
├── assets/readme/       # README hero, app showcase & lifestyle visuals
├── backend/             # Express 5 + MongoDB (Mongoose) + Socket.IO API
│   ├── config/          # Database & Cloudinary setup
│   ├── controllers/     # REST & feature controllers
│   ├── middleware/      # JWT auth & token-bucket rate limiting
│   ├── models/          # 14 Mongoose schemas
│   ├── routes/          # 12 REST route groups
│   ├── services/        # Recommendations, Bloom filter, QuadTree, safety, email, cron
│   ├── sockets/         # Authenticated Socket.IO events & WebRTC signaling
│   └── tests/           # Built-in Node test suite (19 unit & controller tests)
└── frontend/            # Expo 54 / React Native 0.81 mobile & web client
    ├── assets/          # Brand imagery, backgrounds & audio assets
    └── src/
        ├── components/  # Royal Obsidian & Gold UI kit, overlays, HangoutRadar
        ├── config/      # Axios client, constants & Cloudinary config
        ├── navigation/  # Auth, tabs, chat & community navigators
        ├── screens/     # Auth & feature screens (+ .web variants)
        ├── services/    # Socket, sound & haptic services
        ├── store/       # Zustand auth store
        └── theme/       # Design tokens
```

> **Branch Note:** An early v2 monorepo rewrite scaffold (`apps/`, `packages/`, `services/`, `docs/`) is parked on the [`feat/v2-monorepo-scaffold`](https://github.com/Karthik-Siraparapu-1/flayra/tree/feat/v2-monorepo-scaffold) branch to keep `main` focused on the active app.

---

## 🛠️ Tech Stack

- **Backend:** Node.js 20+, Express 5, MongoDB / Mongoose 9, Socket.IO 4, Cloudinary, Nodemailer, OneSignal, `node-cron`
- **Frontend:** React Native 0.81, Expo 54, React Navigation 7, Zustand 5, Axios, Socket.IO Client, Moti / Reanimated, `react-native-webrtc`, `react-native-maps`
- **Testing & CI:** Node built-in test runner (`node:test`), ESLint, GitHub Actions

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>= 18` (Node 20 recommended)
- **MongoDB** connection URI
- **Cloudinary** account (photos & reels)
- **SMTP** credentials (OTP & welcome emails)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:
- `PORT` (defaults to `5001`)
- `MONGO_URI`
- `JWT_SECRET` (required in production)
- `ALLOWED_ORIGINS` (optional comma-separated CORS allowlist; defaults to `*` in dev)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`
- `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY` (optional push notifications)

Run locally:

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

Configure `frontend/.env`:
- `EXPO_PUBLIC_API_URL` (defaults to `http://localhost:5001` or `http://10.0.2.2:5001` on Android emulator)
- `EXPO_PUBLIC_CHAT_SECRET`
- `EXPO_PUBLIC_TURN_URL`, `EXPO_PUBLIC_TURN_USERNAME`, `EXPO_PUBLIC_TURN_CREDENTIAL` (optional, for WebRTC calls across strict NATs)

Start the app:

```bash
npm start          # Expo dev server
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # Web preview
```

---

## 📡 API Overview

| Base Path | Description |
| :--- | :--- |
| `/auth` | University email OTP signup, login & JWT issuance (rate-limited) |
| `/user` | Profile read/update, nearby users (QuadTree), rankings, analytics & reports |
| `/users` | Ranked discover feed (`mode`, `genderPref`, `minAge`, `maxAge`, `intent`) |
| `/swipe` | Left/right swipes & mutual match creation (rate-limited) |
| `/match` | User matches list |
| `/message` | Match chat history |
| `/reels` | Reel upload (multipart or Cloudinary `videoUrl`), ranked feed & likes |
| `/community` | Create/list/join/leave communities & message history |
| `/recording` | Community voice stage recording metadata |
| `/blind-date` | Enroll, status, change request, mutual confirm, verify & report |
| `/crushh` | Anonymous crush voting, personal list & leaderboards |
| `/hangout` | Broadcast, respond, list active pings & accept hangout matches |
| `/wall` | Campus-scoped Echo Wall posts, reactions, hashtags & delete |
| `/posts` | Vibes photo/video feed, likes, comments & privacy controls |
| `/notifications` | Real-time alerts for `@mentions`, likes, follows & matches |
