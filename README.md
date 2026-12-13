# Gather — Event Ticket Booking

A locally runnable event-booking MVP with public event discovery, account authentication, admin event management, poster uploads, seat-aware ticket sales, and cancellations. The application uses MongoDB through Mongoose and does not include deployment infrastructure.

## Features

- React, TypeScript, Vite, Tailwind CSS and React Router single-page application.
- Express + TypeScript REST API with Mongoose models, request validation, consistent JSON errors, and a health endpoint.
- JWT authentication, bcrypt password hashing, user/admin roles, and protected routes.
- Event create, list, search, update, delete, poster upload, and additional seat management.
- Atomic seat reservations to prevent overselling; booking-time price snapshots; owner-only cancellations and seat restoration.
- Local image storage behind a provider interface. JPEG, PNG, and WebP files up to 5 MB are supported.
- Backend Jest/Supertest tests against an isolated in-memory MongoDB and frontend Vitest/Testing Library tests.

## Technology and layout

| Area | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, TypeScript, Zod |
| Data | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Tests | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library |

```text
client/       React application, API client, pages, components, and UI tests
server/       Express API, controllers, services, models, middleware, and API tests
prompts/      Location for complete, unedited AI-session exports
.env.example  Environment variable template; contains placeholders only
```

## Prerequisites

- Node.js 20 or newer and npm 10 or newer.
- A MongoDB Atlas database and a connection string with network access configured for your development machine. Backend tests use `mongodb-memory-server` and do not use or clear your Atlas database.

## Local setup

1. Install all workspace dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`. Replace `MONGODB_URI` with your own connection string and set a unique random `JWT_SECRET` of at least 32 characters. Keep `.env` local; it is ignored by Git.

3. Start the frontend and backend together:

   ```sh
   npm run dev
   ```

   The Vite client defaults to `http://localhost:5173`; the API defaults to `http://localhost:4000`. Or run either process by itself:

   ```sh
   npm run dev -w server
   npm run dev -w client
   ```

4. Check API readiness at `GET http://localhost:4000/api/health`.

The client uses `VITE_API_URL` (default `http://localhost:4000/api`). The server accepts comma-separated `CORS_ORIGINS`, a configurable `PORT`, and `UPLOAD_DIR`. Restart the relevant process after changing environment variables.

## Development admin

Seed the development admin after configuring your local `.env`:

```sh
npm run seed:admin
```

The seed is disabled when `NODE_ENV=production` and is idempotent: it will not overwrite an existing account. You may set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` in `.env`.

**Dummy development credentials:** `admin@eventhub.local` / `Admin@12345`. These are public assessment/demo credentials; replace them before using any shared or non-local environment. Never use these credentials in production.

## API

Base path: `/api`. Successful responses have `{ "success": true, "data": ... }`. Errors have `{ "success": false, "error": { "code": "...", "message": "..." } }`. Authenticated requests use `Authorization: Bearer <JWT>`. User inputs are validated by the API; client validation is only a usability aid.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a user; accepts `name`, `email`, `password`. Role is always `user`. |
| `POST` | `/api/auth/login` | Public | Authenticate with `email`, `password`; returns a JWT and safe user details. |
| `GET` | `/api/health` | Public | API health status. |
| `GET` | `/api/events` | Public | List upcoming events ordered by date. |
| `GET` | `/api/events/search` | Public | Search upcoming events with optional filters below. |
| `POST` | `/api/events` | Admin | Create event; accepts JSON or `multipart/form-data` with optional `poster` image. |
| `PUT` | `/api/events/:id` | Admin | Update event fields and/or poster. |
| `DELETE` | `/api/events/:id` | Admin | Delete an event when it has no confirmed bookings. |
| `POST` | `/api/events/:id/book` | User | Book tickets; body `{ "tickets": 2 }`. |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase capacity; body `{ "seats": 50 }`. |
| `GET` | `/api/bookings/me` | User | List only the authenticated user's bookings. |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel once, before the event starts. |

Search query parameters: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`. Use ISO date values for `from`/`to`, and non-negative numeric values for price limits.

Example:

```sh
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"person@example.com","password":"Password123!"}'

curl -X POST http://localhost:4000/api/events/EVENT_ID/book \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"tickets":2}'
```

Event categories include `concert`, `conference`, `sports`, and `theatre`; validated lowercase custom categories are also accepted. Event codes are unique. Booking quantities and seat additions must be positive integers. A booking uses the event's price at the time of purchase. Insufficient seats return `409`; invalid input and started events return `400`; unauthenticated and unauthorized requests return `401` and `403`. Duplicate emails/event codes return `409`. Posters are served under `/uploads/<generated-filename>`.

## Tests, type checks, and builds

```sh
npm test
npm run test:coverage
npm run typecheck
npm run build
```

The backend suite starts a disposable in-memory MongoDB for each run, creates isolated records, and disconnects afterwards. It does not connect to `MONGODB_URI`. Coverage is emitted under each workspace's `coverage/` directory, which is ignored by Git.

## Screenshots

Add screenshots of the finished application here before submitting the assessment. Suggested images: event discovery on desktop/mobile, registration/login, booking history, and the admin event manager. Do not include credentials or personal data in screenshots.

## My AI Usage

> **Developer completion required:** Replace the placeholders below with an honest account of the AI tools actually used, how they contributed, and your reflection. Do not claim tools or validation that did not occur.

- AI tools used: `[developer: list the tools actually used]`
- Assistance received: `[developer: describe the work those tools helped with]`
- Reflection: `[developer: describe what was useful, what needed correction, and what you learned]`

## AI session history

Create/export the complete session history from the AI tool you used and place the full, unedited exports in `prompts/`. Do not replace full exports with summaries or fabricated transcripts. Before sharing, remove credentials, personal information, and local paths as allowed by the assessment. The repository intentionally contains only a placeholder in this folder.
