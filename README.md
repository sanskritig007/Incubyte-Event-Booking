# Vibora — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)**, clean layered architecture, and a responsive dark-themed React + Tailwind CSS interface.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM, PostgreSQL, JWT (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, Supertest (with isolated `event_booking_test` PostgreSQL database)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **CI/CD & Infra:** Docker Compose (PostgreSQL 16), GitHub Actions

## Architecture & Key Design Decisions

- **Layered Backend (SOLID):** Each domain module (`auth`, `events`, `bookings`) is separated into `routes` → `controller` → `service` → `repository`, keeping HTTP handling, business rules, and Prisma queries decoupled.
- **Atomic Seat Reservations:** Ticket bookings (`POST /api/events/:id/book`) and cancellations (`POST /api/bookings/:id/cancel`) run inside `prisma.$transaction` with conditional seat checks to prevent overselling under concurrent requests.
- **Role-Based Access Control:** Public registration always assigns `USER` role; admin-only operations (`POST/PUT/DELETE /api/events`, `POST /api/events/:id/add-seats`) are protected by `authenticate` and `requireAdmin` middlewares.
- **Debounced Search:** Frontend search filters (`name`, `venue`, `price`, `date`) are debounced (`350ms`) and synced with category filter pills against `GET /api/events/search`.

## Folder Structure

```text
Incubyte-Event-Booking/
├── .github/workflows/ci.yml      # GitHub Actions CI (Postgres, tests, build)
├── backend/
│   ├── prisma/                   # Prisma schema, migrations, and seed script
│   ├── src/
│   │   ├── config/               # Prisma client setup
│   │   ├── middlewares/          # Auth (JWT), Admin guard, Error handler
│   │   ├── modules/              # auth, events, bookings (routes/controller/service/repo)
│   │   ├── utils/                # AppError, JWT, password helpers
│   │   ├── app.ts                # Express app
│   │   └── server.ts             # Server entry point
│   └── tests/                    # Jest + Supertest integration test suites
├── frontend/
│   ├── public/images/events/     # Curated event poster assets
│   └── src/
│       ├── api/                  # Typed fetch wrappers
│       ├── components/           # Navbar, EventCard, EventFormModal, ConfirmModal, etc.
│       ├── context/              # AuthContext
│       ├── pages/                # Login, Register, Events, EventDetail, MyBookings
│       └── utils/                # Event poster & description helpers
├── prompts/                      # Raw exported AI chat history
├── docker-compose.yml            # Local PostgreSQL 16 service
├── TEST_REPORT.md                # Test execution & coverage summary
└── README.md
```

## Environment Variables

| Variable | Location | Description | Example |
|---|---|---|---|
| `PORT` | `backend/.env` | Backend HTTP port | `5001` |
| `DATABASE_URL` | `backend/.env` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/event_booking` |
| `TEST_DATABASE_URL` | `backend/.env` (optional) | Isolated test database URL | `postgresql://postgres:postgres@localhost:5432/event_booking_test` |
| `JWT_SECRET` | `backend/.env` | Secret key for signing JWTs | `your-strong-secret` |
| `VITE_API_URL` | `frontend/.env` (optional) | API base URL (defaults to `/api` proxy) | `http://localhost:5001/api` |

---

## Local Setup Instructions

### Prerequisites
- Node.js (v20+)
- Docker & Docker Compose (for PostgreSQL)

### 1. Start PostgreSQL
From the repository root:
```bash
docker compose up -d
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` if needed (default `PORT=5001` avoids macOS AirPlay Receiver conflict on port `5000`).

Run database migrations and start the backend server:
```bash
npx prisma migrate deploy
npm run dev
```
Backend will run at `http://localhost:5001`.

### 3. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend will run at `http://localhost:5173` (with `/api` proxied to `http://localhost:5001`).

### 4. Creating an Admin User (for Testing Admin UI)
1. Register a normal account via `/register`.
2. Open Prisma Studio:
   ```bash
   cd backend && npx prisma studio
   ```
3. In the `User` table, change the user's `role` from `USER` to `ADMIN` and save.
4. Log out and log back in on the frontend to see the **Admin** badge, **Create Event**, **Edit**, **Delete**, and **+ Seats** controls.

---

## Running Tests & Coverage

Create the isolated test database once:
```bash
docker exec event_booking_db psql -U postgres -c "CREATE DATABASE event_booking_test;"
cd backend
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/event_booking_test npx prisma migrate deploy
```

Run the test suite with coverage:
```bash
cd backend
npm test -- --coverage
```
See [TEST_REPORT.md](./TEST_REPORT.md) for the full test results (**4 suites, 39 tests passing, 94.41% statement coverage**).

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user (`201`)
- `POST /api/auth/login` — Login and receive JWT token (`200`)

### Events (JWT Protected)
- `GET /api/events` — List all upcoming events
- `GET /api/events/search` — Search/filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
- `POST /api/events` — Create event *(Admin only)*
- `PUT /api/events/:id` — Update event *(Admin only)*
- `DELETE /api/events/:id` — Delete event *(Admin only)*

### Bookings (JWT Protected)
- `POST /api/events/:id/book` — Book tickets (`{ "tickets": 2 }`)
- `POST /api/events/:id/add-seats` — Add seats (`{ "seats": 50 }`) *(Admin only)*
- `GET /api/bookings/me` — View logged-in user's bookings
- `POST /api/bookings/:id/cancel` — Cancel own booking before event start

---

## Screenshots

### Authentication (Login & Register)
![Login Page](./docs/screenshots/login.jpg)
![Register Page](./docs/screenshots/register.jpg)

### Events Dashboard (User & Admin Views)
![User Events Dashboard](./docs/screenshots/dashboard-user.jpg)
![Admin Events Dashboard](./docs/screenshots/dashboard-admin.jpg)

### Event Detail & Ticket Booking
![Event Detail & Booking](./docs/screenshots/event-detail.jpg)
![Booking Confirmed](./docs/screenshots/booking-confirmed.png)

### My Bookings & Confirmation Modals
![My Bookings](./docs/screenshots/my-bookings.png)
![Cancel Booking Modal](./docs/screenshots/cancel-modal.png)
![Logout Confirmation Modal](./docs/screenshots/logout-modal.jpg)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant throughout the project lifecycle.

### How I Used AI
- **Planning & Architecture:** Discussed phase-wise breakdown, database schema design (`User`, `Event`, `Booking`), and clean layered architecture (`routes → controller → service → repository`).
- **TDD Workflow (Red → Green → Refactor):** Collaborated phase-by-phase to write failing Jest + Supertest integration tests first, implement minimal passing logic, and then refactor into clean, reusable services and repositories.
- **Frontend UI Adaptation:** Adapted a dark-mode event discovery mobile concept into a responsive React + Tailwind CSS web application, including debounced search, booking modals, and role-based admin controls.
- **Debugging & Environment Fixes:** Diagnosed macOS port `5000` AirTunes conflict (moved backend to `5001`), Docker socket context issues, and test database isolation (`event_booking_test`).

### Reflection on AI Impact
Using AI in a structured, phase-by-phase TDD workflow kept the codebase clean and easy to understand while speeding up boilerplate and test authoring. Reviewing each commit before pushing and testing every feature end-to-end ensured I understood every design trade-off, transaction boundary, and validation rule in the system.
