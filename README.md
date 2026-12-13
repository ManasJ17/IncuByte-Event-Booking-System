# Event Ticket Booking System

A full-stack Event Ticket Booking System built as part of the Incubyte TDD Kata assessment. Users can browse events, book tickets, and manage their bookings. Organizers can request to host events, and **admins approve or reject organizer requests** before they become active. Administrators manage all events and organizers with dedicated admin credentials.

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

The Event Ticket Booking System is a modern web application that allows users to discover events (concerts, conferences, sports, theatre, and more) and book tickets. Administrators can create, update, and delete events and manage seat availability. Organizers must request approval from an admin before they can manage events; admins review these requests and mark them as legitimate or not.

## Features

### User-facing
- User registration and login with token-based (JWT) authentication
- Browse all upcoming events on a dashboard
- Search and filter events by name, venue, category, date range, and price range
- Book tickets for an event (with real-time seat availability)
- View personal bookings with a cancellation option
- Cancel eligible bookings before the event starts

### Organizer-facing
- Submit an organizer request to host events
- View approval status (pending / approved / rejected)
- Manage own events once approved by admin

### Admin-facing
- Admin login with dedicated credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD`)
- Approve or reject organizer requests (mark as legitimate or not)
- Create, update, and delete events
- Add seats to an existing event
- Manage all events and organizers
- Unique event codes enforced

### Booking safeguards
- Cannot book past events
- Cannot exceed available seats
- Cannot book fewer than 1 ticket or non-whole numbers
- Cancellation only by the booking owner, only before the event starts
- A booking cannot be cancelled twice

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js / TypeScript (Express or NestJS) — *or* Python (Django/FastAPI) — *or* Ruby (Rails) |
| Database | PostgreSQL / MongoDB / SQLite (persistent, not in-memory) |
| Frontend | HTML5, CSS3, Tailwind CSS, React (SPA) |
| Auth | JWT (token-based) |
| Testing | Backend test suite (e.g., Jest/Pytest/RSpec) + frontend tests |

## Project Structure

```
.
├── backend/          # REST API server
├── frontend/         # React SPA
├── screenshots/      # Application screenshots
├── prompts/          # AI chat history exports (as exported by the tool)
├── tests/            # Test suites / test reports
├── README.md
└── ...
```

## Getting Started

### Prerequisites

- Node.js 18+ (if using Node backend) / Python 3.11+ / Ruby 3.x
- A running database instance (PostgreSQL, MongoDB, or SQLite)
- npm / yarn / pip / bundler
- Git

### Environment Variables

Create a `.env` file in the `backend/` directory (adjust path/format for your stack):

```dotenv
PORT=3000
DATABASE_URL=<your-database-connection-string>
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=7d

# Admin credentials for organizer approval and system management
ADMIN_EMAIL=admin@eventhub.local
ADMIN_PASSWORD=Admin@12345
```

> **Note:** `ADMIN_EMAIL` and `ADMIN_PASSWORD` are used for the admin login. The admin is responsible for reviewing organizer requests and marking organizers as legitimate or not before they can manage events.

### Backend Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd event-ticket-booking-system/backend

# 2. Install dependencies
npm install          # or: pip install -r requirements.txt / bundle install

# 3. Configure environment
cp .env.example .env
# Edit .env with your database connection string, JWT secret, and ADMIN_EMAIL/ADMIN_PASSWORD

# 4. Run database migrations
npm run migrate      # or equivalent command for your stack

# 5. Seed admin account (optional, if applicable)
npm run seed

# 6. Start the server
npm run dev          # or: python manage.py runserver / rails server
```

The backend API will be available at `http://localhost:3000` (adjust port as needed).

### Frontend Setup

```bash
cd ../frontend

# 1. Install dependencies
npm install

# 2. Configure API base URL
cp .env.example .env
# Set VITE_API_URL (or equivalent) to your backend URL

# 3. Start the dev server
npm run dev
```

The frontend will be available at `http://localhost:5173` (adjust as needed).

## Admin & Organizer Workflow

1. **Organizer Request** — An organizer submits a request to become an event organizer.
2. **Admin Review** — The admin logs in with `ADMIN_EMAIL` (`admin@eventhub.local`) and `ADMIN_PASSWORD` (`Admin@12345`), then views pending organizer requests.
3. **Approval / Rejection** — The admin marks the organizer as **legitimate (approved)** or **not legitimate (rejected)**.
4. **Organizer Access** — Only approved organizers can create and manage events.
5. **Admin Oversight** — The admin remains manager of all events and organizers, with full CRUD over events and seat inventory.

## API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Log in and receive a JWT | Public |

### Admin Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/admin/login` | Admin login (organizer approval) | Public |

### Organizers
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/organizers/request` | Submit organizer request | Protected |
| GET | `/api/organizers/pending` | List pending organizer requests | Admin |
| POST | `/api/organizers/:id/approve` | Approve organizer request | Admin |
| POST | `/api/organizers/:id/reject` | Reject organizer request | Admin |

### Events
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/events` | Create a new event | Organizer / Admin |
| GET | `/api/events` | List all upcoming events | Protected |
| GET | `/api/events/search` | Search/filter events | Protected |
| PUT | `/api/events/:id` | Update an event | Organizer (owner) / Admin |
| DELETE | `/api/events/:id` | Delete an event | Organizer (owner) / Admin |
| POST | `/api/events/:id/book` | Book tickets for an event | Protected |
| POST | `/api/events/:id/add-seats` | Add seats to an event | Admin |

### Bookings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/bookings/me` | Get the logged-in user's bookings | Protected |
| POST | `/api/bookings/:id/cancel` | Cancel a booking | Protected (owner only) |

### Event fields
Each event has: unique ID, event code, name, venue, category (concert, conference, sports, theatre, …), date and time, ticket price, and number of seats available.

### Booking fields
Each booking stores: user, event, number of tickets, total price (ticket price at booking time × tickets), booking date/time, and status (`confirmed` or `cancelled`).

## Business Rules

1. **Unique event code** — No two events may share an event code. Adding or updating an event with a duplicate code is rejected with a clear error.
2. **Ticket count** — Must be a whole number ≥ 1 and ≤ available seats. Invalid requests are rejected with a clear error and seats do not change.
3. **No past events** — An event whose date/time has passed cannot be booked.
4. **Booking record** — Every successful booking is stored with user, event, tickets, total price, booking date/time, and status.
5. **Cancellation** — Only the booking owner may cancel, and only before the event starts. Cancelling marks the booking as cancelled and returns its tickets to available seats. A booking cannot be cancelled twice.
6. **Organizer approval** — Organizer requests must be approved by an admin before the organizer can manage events. Admins mark organizers as legitimate or not.

## Testing

The project follows the Red-Green-Refactor TDD cycle. Commit history reflects this pattern, especially for backend logic.

```bash
# Backend tests
cd backend
npm test            # or: pytest / rspec

# Frontend tests
cd frontend
npm test
```

Aim for high test coverage with meaningful test cases. Test reports are included in the repository.

## My AI Usage

### Tools used
- **Claude (Anthropic)** — used as the primary AI assistant for brainstorming API endpoint structures, drafting boilerplate for controllers/services, generating unit tests, debugging, and refining documentation.
- **GitHub Copilot** — used for inline code completion and boilerplate generation during implementation.

### How I used them
- Brainstormed RESTful endpoint structures and request/response shapes, including the organizer approval workflow and admin authentication.
- Generated initial boilerplate for controllers, services, and test scaffolding, then manually added validation logic and business rules.
- Used AI to draft and refine test cases, then adjusted them to match the Red-Green-Refactor TDD cycle.
- Leveraged AI for debugging failing tests and reviewing code for SOLID principles.
- Used AI to help draft and structure this README and project documentation.

### Reflection
AI tools significantly accelerated boilerplate generation, test scaffolding, and documentation, allowing more time to focus on business logic, edge cases, and code quality. Every AI-generated snippet was reviewed, tested, and adapted to fit the project's requirements. AI was treated as a collaborator, not a replacement — final decisions on architecture and correctness remained manual.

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
![Admin as manager](screenshots/admin%20as%20manager%20of%20all%20events%20and%20orga...png)

### User Profile
![User profile](screenshots/userprofile.png)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on code style, testing, and the PR workflow. Commit messages should be clear and descriptive, narrating the development journey. For commits where AI was used, add the AI as a co-author:

```
git commit -m "feat: Implement user registration endpoint

Used an AI assistant to generate the initial boilerplate for the
controller and service, then manually added validation logic.

Co-authored-by: AI Tool Name <AI@users.noreply.github.com>"
```

## License

This project is submitted as part of the Incubyte assessment. See the repository license for details.

---

## Project Status

- Status: In development
- Last updated: 2026-12-13

## Support

- Issues: open a GitHub Issue in this repository
- Questions: reach out via the assessment submission channel
