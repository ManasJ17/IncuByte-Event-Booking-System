# Gather Event Ticket Booking System

A full-stack event discovery and ticket booking application built for the Incubyte TDD Kata assessment. Customers can find events, reserve tickets, manage bookings, and view or download digital ticket confirmations. Organizers can apply to publish events and manage their own events after approval. Super admins review organizer applications, manage events across the platform, and view platform analytics.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Deployment](#deployment)
- [Admin & Organizer Workflow](#admin--organizer-workflow)
- [API Reference](#api-reference)
- [Business Rules](#business-rules)
- [Testing](#testing)
- [My AI Usage](#my-ai-usage)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Gather lets customers discover events by keyword, category, location, date, ticket price, and seat availability, then book tickets through a responsive web application. Bookings have unique confirmation IDs and can be viewed as digital tickets or downloaded as PDFs. Customers can manage profiles and booking history. Organizers register separately and must be approved before managing their own events. Super admins manage organizer accounts and events across the platform.

## Features

### User-facing
- Customer registration and login using JWT authentication
- Browse, search, filter, sort, and paginate publicly discoverable events
- Explore categories and view event details, organizer, venue, date, price, and seats available
- Book tickets subject to availability
- View personal bookings, unique booking confirmation IDs, and digital tickets
- Download ticket PDFs and cancel eligible bookings before the event starts
- View and update profile name and phone number; change password after verifying the current password
- View booking statistics, history, and upcoming events in the customer profile

### Organizer-facing
- Register and sign in through the organizer portal
- New accounts have pending status; accounts may be pending, approved, rejected, or suspended
- Manage only their own events after approval, including poster uploads and seat additions
- View event-specific booking activity and organizer dashboard analytics

### Admin-facing
- Sign in using the seeded admin account
- Review organizer accounts and approve, reject, suspend, or reactivate them
- Create, update, and delete events across the platform and manage seat availability
- View platform-wide analytics, recent bookings, revenue, ticket sales, and top organizers

### Booking safeguards
- Cannot book past events or exceed available seats
- Ticket quantity must be a whole number of at least one
- Booking confirmation IDs are unique and stored with the booking
- Only the booking owner can view or cancel a booking
- Cancellation is allowed only before the event starts; seats are restored and cancelled bookings remain visible as cancelled
- Organizer event ownership and role checks are enforced by the backend

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, TypeScript, Express |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Validation and uploads | Zod, Multer |
| Security middleware | Helmet, CORS, express-rate-limit |
| Ticket PDF and icons | jsPDF, Lucide React |
| Testing | Jest and Supertest (server); Vitest and Testing Library (client) |

## Project Structure

```
.
├── client/           # React + TypeScript frontend (Vite, Tailwind CSS)
├── server/           # Express + TypeScript API
│   └── src/
│       ├── config/       # Environment loading
│       ├── controllers/  # HTTP request handlers
│       ├── middleware/   # Authentication, uploads, error handling
│       ├── models/       # Mongoose schemas
│       ├── routes/       # REST API routes
│       ├── scripts/      # Admin and development sample-data seeds
│       └── services/     # Application and database logic
├── screenshots/      # Application screenshots referenced below
├── prompt/           # Project phase and development conversation notes
├── .env.example      # Environment variable template
├── package.json      # npm workspaces and root scripts
├── README.md
└── package-lock.json
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- MongoDB Atlas account/cluster or a local MongoDB instance
- Git

### Clone and install

```bash
git clone https://github.com/ManasJ17/IncuByte-Event-Booking-System.git
cd IncuByte-Event-Booking-System
npm install
```

The repository uses npm workspaces for the `client` and `server`; install dependencies once from the repository root.

### Environment Variables

Copy the root template to a root `.env` file:

```bash
cp .env.example .env
```

In PowerShell, use `Copy-Item .env.example .env`. Edit `.env` and set your MongoDB connection string, a strong random `JWT_SECRET`, and your own admin account values. Do not commit `.env` or use development credentials in production.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string used by the running API and admin seed. |
| `JWT_SECRET` | Secret used to sign access tokens. |
| `JWT_EXPIRES_IN` | Token lifetime; defaults to `1h`. |
| `PORT` | Backend port; defaults to `4000`. |
| `CORS_ORIGINS` | Comma-separated allowed browser origins; defaults to `http://localhost:5173`. |
| `UPLOAD_DIR` | Event poster storage directory; defaults to `server/uploads`. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Values used when creating the development admin account. |
| `VITE_API_URL` | Frontend API base URL; defaults to `http://localhost:4000/api`. |
| `MONGODB_URI_DEVELOPMENT` | Separate development database used by the optional sample-data seed. |
| `SAMPLE_ORGANIZER_PASSWORD` | Password assigned to sample organizer accounts created by the seed. |

For Atlas, create a database user, allow your development machine's IP in Network Access, and use the provided connection string as `MONGODB_URI`. The sample-data seed requires a separate development database in `MONGODB_URI_DEVELOPMENT`; it refuses to run in production or against the same database as `MONGODB_URI`.

### Backend Setup

From the repository root, initialize the development admin account and start the API:

```bash
npm run seed:admin
npm run dev -w server
```

The API listens on `http://localhost:4000` by default. Check `http://localhost:4000/api/health` to verify it is responding. There are no database migration commands; Mongoose uses the configured MongoDB database.

### Frontend Setup

In a second terminal, from the repository root, start the Vite development server:

```bash
npm run dev -w client
```

Open `http://localhost:5173`. The Vite configuration reads `VITE_API_URL` and `PORT` from the root `.env` file. Alternatively, start both services together from the root with `npm run dev`.

### Development sample data

The optional seed creates four approved sample organizers and twenty sample events. It uses only `MONGODB_URI_DEVELOPMENT` and requires `SAMPLE_ORGANIZER_PASSWORD`:

```bash
npm run seed:sample-events
```

The seed is idempotent: it adds missing sample data and leaves existing records unchanged. Sample organizer emails use the `@sample-organizers.local` domain; their password is the value configured in `SAMPLE_ORGANIZER_PASSWORD`.

## Admin & Organizer Workflow

1. **Organizer application** — An organizer registers through the organizer portal. The account is created with `pending` status.
2. **Admin review** — A super admin signs in with the seeded admin account and reviews pending applications.
3. **Organizer status** — The admin can approve, reject, suspend, or reactivate an organizer. Only approved organizers can sign in to manage events.
4. **Organizer access** — An approved organizer can create, edit, delete, and add seats to their own events, and view bookings for those events.
5. **Admin oversight** — A super admin can manage all events and organizers and view platform-wide analytics.

## API Reference

All endpoints are prefixed with `/api`. Protected endpoints require a bearer JWT; access is also restricted by account role and event ownership.

### Health
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/health` | Check API availability | Public |

### Customer authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a customer | Public |
| POST | `/api/auth/login` | Sign in a customer or seeded admin | Public |

### Organizer authentication and management
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/organizer/auth/register` | Apply for an organizer account | Public |
| POST | `/api/organizer/auth/login` | Sign in as an approved organizer | Public |
| GET | `/api/organizer/dashboard` | Get analytics for the organizer's events | Organizer |
| GET | `/api/organizer/events` | List the organizer's events | Organizer |
| GET | `/api/organizer/bookings` | List bookings for the organizer's events | Organizer |
| POST | `/api/organizer/events` | Create an event | Organizer |
| PUT | `/api/organizer/events/:id` | Update an owned event | Organizer (owner) |
| DELETE | `/api/organizer/events/:id` | Delete an owned event | Organizer (owner) |
| POST | `/api/organizer/events/:id/add-seats` | Add seats to an owned event | Organizer (owner) |

### Events
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/events` | List publicly discoverable events | Optional |
| GET | `/api/events/search` | Search, filter, sort, and paginate events | Public |
| GET | `/api/events/categories` | List event categories and counts | Public |
| GET | `/api/events/:id` | Get event details | Public |
| POST | `/api/events` | Create an event | Organizer / Admin |
| PUT | `/api/events/:id` | Update an event | Organizer (owner) / Admin |
| DELETE | `/api/events/:id` | Delete an event | Organizer (owner) / Admin |
| POST | `/api/events/:id/book` | Book tickets | Customer |
| POST | `/api/events/:id/add-seats` | Add seats to an event | Organizer (owner) / Admin |

### Bookings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/bookings/me` | Get the signed-in customer's bookings | Customer |
| GET | `/api/bookings/:id/ticket` | Get ticket details for a booking | Customer (owner only) |
| POST | `/api/bookings/:id/cancel` | Cancel an eligible booking | Customer (owner only) |

### Profiles
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/profile` | Get the signed-in customer's profile and booking summary | Customer |
| PUT | `/api/profile` | Update profile name and phone number | Customer |
| PUT | `/api/profile/password` | Change password after current-password verification | Customer |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/dashboard` | Get platform-wide analytics | Admin |
| GET | `/api/admin/organizers` | List organizers | Admin |
| GET | `/api/admin/organizers/pending` | List pending organizers | Admin |
| PUT | `/api/admin/organizers/:id/approve` | Approve an organizer | Admin |
| PUT | `/api/admin/organizers/:id/reject` | Reject an organizer | Admin |
| PUT | `/api/admin/organizers/:id/suspend` | Suspend an organizer | Admin |
| PUT | `/api/admin/organizers/:id/activate` | Reactivate an organizer | Admin |

The admin status routes are implemented by `/api/admin/organizers/:id/:action`, with `action` limited to `approve`, `reject`, `suspend`, or `activate`.

### Event fields
Each event includes its ID, unique event code, name, description, category, venue, date and time, ticket price, total and available seats, optional poster, and organizer reference when applicable. Existing events without an organizer reference remain supported.

### Booking fields
Each booking stores the customer, event, unique confirmation ID, ticket quantity, total price at booking time, booking date/time, and status (`confirmed` or `cancelled`). Ticket details are loaded from the database, not accepted from the ticket page.

## Business Rules

1. **Unique event code** — No two events may share an event code. Adding or updating an event with a duplicate code is rejected with a clear error.
2. **Ticket count** — Must be a whole number ≥ 1 and ≤ available seats. Invalid requests are rejected with a clear error and seats do not change.
3. **No past events** — An event whose date/time has passed cannot be booked.
4. **Booking record** — Every successful booking is stored with its owner, event, unique confirmation ID, ticket count, total price, booking date/time, and status.
5. **Cancellation** — Only the booking owner may cancel, and only before the event starts. Cancelling marks the booking as cancelled and returns its tickets to available seats. A booking cannot be cancelled twice.
6. **Organizer approval and status** — New organizer applications are pending. Only approved organizers can manage their own events; admins can also reject, suspend, or reactivate organizers.
7. **Role and ownership checks** — Protected API operations validate the JWT, role, and event or booking ownership as appropriate.

## Testing

Backend tests use Jest and Supertest; frontend tests use Vitest and Testing Library. Run the existing scripts from the repository root:

```bash
npm test
npm run test:coverage
```

The root commands run the corresponding test or coverage script in both workspaces.

## My AI Usage

GitHub Copilot was used as an AI assistant throughout development. It helped break down the requested MVP and later feature phases, implement and refine frontend and backend code, investigate issues, and improve the visual design. It also assisted with documentation, including this README alignment.

AI suggestions were checked against the existing source code and project requirements. The repository and its configured build commands were used to validate changes when appropriate; design and implementation decisions remained subject to review rather than being accepted automatically.

## Screenshots

Screenshots of the final application in action:

### Sign In
![Sign In Page](screenshots/Sigin%20Page.png)

### Explore Events
![Explore](screenshots/Explore.png)

### Event Explore by User
![Event explore by user](screenshots/Event%20explore%20by%20user.png)

### Event Details
![Event details](screenshots/Event%20details.png)

### Event Booking Confirmation
![Booking confirmation](screenshots/Event%20booking%20confirmation.png)

### Organizer Request
![Organizer request](screenshots/Organizer%20request.png)

### Organizer Approval Pending
![Approval pending](screenshots/organizer%20approval%20pending.png)

### Organizer Dashboard
![Organizer dashboard](screenshots/organizer%20dashboard.png)

### Admin Handle Event and Organizer
![Admin handle event and organizer](screenshots/Admin%20handle%20event%20and%20organizer.png)

### Admin as Manager of All Events and Organizers
![Admin as manager](screenshots/admin%20as%20manager%20of%20all%20events%20and%20organizer%20.png)

### User Profile
![User profile](screenshots/userprofile.png)

## Contributing

No separate `CONTRIBUTING.md` is currently included. Contributions should preserve existing role and ownership safeguards, follow the client/server workspace structure, and run the relevant type-check, build, and test scripts before submission.

## License

This project is submitted as part of the Incubyte assessment. A separate license file is not currently included in the repository.

---

## Deployment

The application deployment uses Render and MongoDB Atlas:

- **Frontend:** Render Static Site. Build the client with `npm run build -w client` from the repository root and publish `client/dist`.
- **Backend:** Render Web Service. Build with `npm run build -w server` and start with `npm run start -w server` from the repository root.
- **Database:** MongoDB Atlas, configured through the backend's `MONGODB_URI`.

Configure environment variables in the corresponding Render service settings. Set the frontend's `VITE_API_URL` to the deployed backend API URL and set the backend's `CORS_ORIGINS` to allow the deployed frontend origin. The backend also requires `MONGODB_URI` and `JWT_SECRET`. This setup uses Render's native Node.js build and start commands; Docker is not used.

## Project Status

- Status: In development
- Deployment Link: https://event-booking-client.onrender.com/
- Last updated: 2026-12-13
- ADMIN_EMAIL=admin@eventhub.local and ADMIN_PASSWORD=Admin@12345

## Support

- Issues: open a GitHub Issue in this repository
- Questions: reach out via the assessment submission channel
