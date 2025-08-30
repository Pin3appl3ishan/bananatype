# Multiplayer Typing Race (Monkeytype-Style) - Spring Boot Edition

A real-time, room-based typing race game inspired by Monkeytype — with a smooth typing experience, simple UI, and multiplayer support.

This version uses **Spring Boot** with **PostgreSQL** for backend services, providing a robust, scalable architecture.

---

## 🚀 Project Overview
Players can create or join rooms to compete in typing races with the same given text.  
The typing interface mimics Monkeytype’s feel, starting with light & dark themes (more themes planned).  
Real-time progress tracking is handled via WebSockets (Spring), with PostgreSQL managing persistent data.

---

## 📌 Core Features (MVP)
### 1. Typing Engine
- Highlight current character.
- Correct keystrokes → green, incorrect → red.
- Auto-scroll for long text.
- Display WPM, accuracy, and elapsed time.

### 2. Themes
- Light & Dark themes for MVP.
- Theme toggle in settings.
- Architecture for easy future theme addition.

### 3. Multiplayer Rooms
- **Create Room**:
  - Auto-generate Room ID (short & unique).
  - Optional password for private rooms.
- **Join Room** via ID & password.
- Rooms exist for the game session (can be persisted later for history).

### 4. Game Start Flow
- Host starts game → 3-second countdown.
- All players receive same text.
- Real-time WPM, accuracy, and progress sync using **Spring WebSockets**.

### 5. Results Screen
- Show WPM, accuracy, and completion time for each player.
- Option to “Play Again” or “Exit Room”.

---

## 🖥 UI Structure
**Main Screens:**
1. **Home** — Create Room / Join Room / Theme Toggle
2. **Create Room Modal** — Room name, password (optional)
3. **Join Room Modal** — Room ID + password
4. **Lobby** — Player list, host controls
5. **Game Screen** — Typing interface, progress bars
6. **Results Screen** — Leaderboard after race

---

## 🛠 Tech Stack
### Frontend
- React + TypeScript
- Tailwind CSS (fast styling & theming)
- Framer Motion (animations)
- WebSocket client

### Backend
- **Spring Boot**
  - Spring WebSocket (real-time multiplayer)
  - Spring Data JPA (database access)
  - Spring Security (optional for auth)
- **PostgreSQL** (persistent storage)

### Hosting
- **Frontend**: Vercel / Netlify
- **Backend**: Render / Railway / VPS
- **Database**: PostgreSQL on Supabase / Railway / AWS RDS

---

## 📄 Text Source
For MVP:
- **Static word list** (JSON) stored in backend resources.
- Randomly select N words per game.

Later:
- Public domain text (Project Gutenberg API).
- Random sentence generators.

---

## 📋 Feature Implementation Roadmap

| Step | Feature | Description |
|------|---------|-------------|
| 1 | Typing UI | Build single-player typing interface with WPM & accuracy tracking. |
| 2 | Theme Toggle | Light/Dark theme with Tailwind CSS. |
| 3 | Backend Setup | Spring Boot + PostgreSQL basic project structure. |
| 4 | Room Management | Create/join rooms using REST + WebSockets. |
| 5 | Countdown & Shared Text | Backend sends same text to all clients with countdown start. |
| 6 | Multiplayer Sync | WebSocket updates for progress & stats. |
| 7 | Results Screen | Leaderboard from backend stats. |
| 8 | Text Source Upgrade | Use API/public domain/random sentence generator. |
| 9 | More Themes | Add more color schemes & customization. |

---
