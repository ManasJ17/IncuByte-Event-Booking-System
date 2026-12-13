# Event Ticket Booking System --- GitHub Copilot Build Instructions

## 1. Goal

Build a complete, locally runnable MVP of the **TDD Kata: Event Ticket
Booking System** from scratch in this repository. Implement the backend,
MongoDB persistence, frontend, authentication, event management, ticket
booking, cancellation, automated tests, and documentation.

**Do not implement deployment or deploy the application in this phase.**
Keep the project deployment-ready through clean configuration,
environment variables, modular architecture, and a storage abstraction.

Use: - Frontend: React + TypeScript + Vite + Tailwind CSS. - Backend:
Node.js + Express + TypeScript. - Database: MongoDB Atlas using
Mongoose. - Authentication: JWT access tokens, bcrypt password hashing,
and role-based authorization. - Testing: Jest + Supertest for backend
(or an equally suitable TypeScript-compatible setup); Vitest + React
Testing Library for frontend.

Use a clear monorepo structure, for example `client/`, `server/`, and
root-level `README.md`, `.gitignore`, and `prompts/`.

## 2. Authentication and authorization

Implement: - `POST /api/auth/register` - `POST /api/auth/login`

Registration must accept the user's name, email, and password. Validate
inputs, enforce unique email addresses, hash passwords with bcrypt, and
assign the `user` role by default. Never allow public registration to
assign the `admin` role. - Login must verify credentials and return a
signed JWT and safe user details. - Add authentication middleware to
validate JWTs and authorization middleware for admin-only operations. -
Do not return password hashes in API responses. - Configure JWT secret
and expiry through environment variables.

Create a development-only seed script that creates this dummy admin
account if it does not already exist:

-   Email/ID: `admin@eventhub.local`
-   Password: `Admin@12345`
-   Role: `admin`

Hash the seed password. Make seed credentials configurable through
environment variables, document that these are development credentials,
and never seed this account in production.

## 3. MongoDB data models

Use Mongoose schemas, validation, timestamps, and appropriate indexes.

### User

-   name
-   email (unique, normalized/lowercase)
-   passwordHash
-   role (`user` or `admin`)
-   createdAt / updatedAt

### Event

-   eventCode (unique, required)
-   name
-   description
-   venue
-   category (`concert`, `conference`, `sports`, `theatre`, or a
    validated extensible category)
-   dateTime
-   ticketPrice (non-negative number)
-   totalSeats
-   availableSeats
-   poster/image URL or stored file reference
-   createdBy (User reference)
-   timestamps

Create a unique database index on `eventCode`. Handle duplicate-key
errors with a clear client-facing message. Validate that total and
available seats are non-negative integers and available seats never
exceed total seats.

### Booking

-   user (User reference)
-   event (Event reference)
-   tickets (positive integer)
-   unitPriceAtBooking
-   totalPrice
-   bookedAt
-   status (`confirmed` or `cancelled`)
-   timestamps

Persist the ticket price at booking time so later event price changes do
not alter historical booking totals.

## 4. Required REST API

Implement the exact routes and HTTP methods below. Use consistent JSON
response and error formats, appropriate status codes, input validation,
and centralized error handling.

### Auth

-   `POST /api/auth/register`
-   `POST /api/auth/login`

### Events

-   `POST /api/events` --- admin only; create event.
-   `GET /api/events` --- list upcoming events.
-   `GET /api/events/search` --- search/filter by name, venue, category,
    date range, and price range.
-   `PUT /api/events/:id` --- admin only; update event.
-   `DELETE /api/events/:id` --- admin only; delete event.
-   `POST /api/events/:id/book` --- authenticated user; body:
    `{ "tickets": 2 }`.
-   `POST /api/events/:id/add-seats` --- admin only; body:
    `{ "seats": 50 }`.

### Bookings

-   `GET /api/bookings/me` --- authenticated user; return only that
    user's bookings.
-   `POST /api/bookings/:id/cancel` --- authenticated booking owner
    only.

Ensure `/api/events/search` is registered before `/api/events/:id`
routes so it is not interpreted as an ID.

## 5. Business rules --- must be enforced server-side

1.  Event codes must be unique. Reject duplicate codes on create and
    update with a clear error.
2.  Ticket quantity must be a whole number of at least 1.
3.  A booking must never exceed available seats.
4.  Invalid booking requests must not change available seats.
5.  Events that have already started cannot be booked.
6.  Each successful booking stores user, event, ticket count, unit price
    at booking, total price, booking date/time, and `confirmed` status.
7.  Only the booking owner can cancel a booking.
8.  Cancellation is allowed only before the event starts.
9.  A booking cannot be cancelled more than once.
10. Successful cancellation changes status to `cancelled` and restores
    the exact number of seats.
11. Prevent overselling under concurrent booking requests. Use an atomic
    conditional MongoDB update (decrement only when enough seats
    remain); use transactions where supported and design failure
    handling so a failed booking record creation cannot leave seats
    incorrectly deducted.
12. Admin-only operations must reject normal users, even if they
    manually call the API.
13. Validate event IDs, dates, prices, seat counts, and all user input.
    Do not trust frontend validation alone.

## 6. Event poster upload

Allow admins to upload an event image/poster while creating or updating
an event. Support common image formats (JPEG, PNG, and WebP), enforce a
reasonable file-size limit, validate MIME type and file content where
practical, and return a usable image URL/reference to the frontend.

For local development, implement a local upload provider. Keep it behind
a small storage service/interface so a cloud provider can be added later
without changing event business logic. Serve local uploads safely
through Express. Do not commit uploaded files or secrets.

## 7. Frontend requirements

Build a polished, responsive, accessible single-page application using
React, TypeScript, Tailwind CSS, and React Router.

Required screens and functionality: - Login and registration forms with
validation and clear error/loading states. - Upcoming-events homepage
with attractive event cards, poster, date/time, venue, category, ticket
price, and available seats. - Search and filters for name, venue,
category, date range, and price range. - Event booking interaction:
select ticket quantity, show total price, confirm booking, and display
API errors clearly. - Disable booking for sold-out or already-started
events. - My Bookings page showing booking details, ticket count, total
price, booking date, and status. - Show cancellation only when the
booking is eligible; handle server-side rejection gracefully. - Admin
dashboard and forms to create, edit, and delete events, upload posters,
and add seats. - Protect admin UI routes based on the authenticated
user's role, while still enforcing authorization on the backend. -
Persist login state safely and attach the JWT to protected API requests.
Handle expired/invalid tokens. - Include empty states, loading skeletons
or indicators, success/error notifications, and responsive layouts.

Design direction: clean, modern event-booking product; strong
typography, consistent spacing, attractive event imagery, refined cards,
subtle interactions, and mobile responsiveness. Avoid a generic
unfinished dashboard look.

## 8. TDD and quality requirements

Follow Red → Green → Refactor. Write meaningful tests before
implementing each important behavior, especially backend business logic.

At minimum, test: - Registration success, invalid input, duplicate
email, and password hashing. - Login success and invalid credentials. -
JWT authentication and admin/user authorization. - Event creation,
validation, duplicate event code, update, and deletion. - Event search
filters. - Valid booking and correct total-price calculation. - Zero,
negative, fractional, and excessive ticket quantities. - Sold-out and
past-event booking rejection. - Concurrent booking / overselling
protection. - User booking history isolation. - Booking cancellation by
owner, rejection for another user, rejection after event starts,
duplicate cancellation, and seat restoration. - Add-seats authorization
and validation. - Frontend auth flows, event rendering, booking
interactions, and role-based UI.

Use isolated test data and a test database. Do not run destructive tests
against the real development database. Keep tests deterministic and
clean up test records.

## 9. Project quality and developer experience

-   Use controllers, services, models, routes, middleware, validators,
    and shared types rather than putting all logic in route handlers.
-   Keep frontend API calls in a dedicated API/service layer.
-   Use environment variables and provide `.env.example` with
    placeholders only.
-   Add `.env`, secrets, local uploads, build outputs, and
    `node_modules` to `.gitignore`.
-   Never hardcode or print database credentials, JWT secrets, or
    passwords.
-   Provide useful scripts for development, build, lint/typecheck,
    tests, and admin seeding.
-   Add request validation and centralized error handling.
-   Add CORS configuration through environment variables.
-   Add a health endpoint such as `GET /api/health`.
-   Ensure both frontend and backend start locally with clearly
    documented commands.
-   Keep deployment-specific implementation out of scope, but avoid
    hardcoded localhost assumptions and make ports, origins, and storage
    configurable.

## 10. README and assessment deliverables

Create a comprehensive `README.md` containing: - Project overview and
features. - Technology stack and architecture. - Prerequisites. - Local
setup instructions for frontend and backend. - MongoDB Atlas
configuration using a placeholder connection string. - Environment
variable documentation. - How to seed the development admin. - Dummy
development admin credentials listed above, with a warning to change
them. - All API endpoints, authentication requirements, request
examples, and important response/error behavior. - How to run tests and
generate a test report. - Screenshot placeholders/instructions for the
finished application. - A mandatory section titled **My AI Usage**
describing the actual AI tools used, what they helped with, and an
honest reflection. Do not fabricate usage; leave clear placeholders for
the developer to complete. - A note explaining how to preserve/export
complete AI chat histories in `prompts/`.

Create the root `prompts/` directory. Do not fabricate, summarize, or
claim to have exported AI chat histories. The developer must place the
complete, unedited exported sessions there and may redact credentials,
personal information, and local paths as allowed by the assessment.

## 11. Git workflow and final acceptance

This is a fresh assessment repository. Do not copy code from another
assessment or existing repository. Do not initialize deployment or
perform deployment.

Use small, meaningful commits that reflect actual work and the TDD
progression. For commits where AI assistance was used, follow the
assessment's required `Co-authored-by` trailer, using the actual AI tool
identity and email format specified by the assessment. Do not falsely
claim a test was run or passed.

Before declaring completion: - Install dependencies and run the
application locally. - Run backend and frontend tests, lint/typecheck,
and production builds. - Fix all blocking errors. - Verify every
required endpoint against MongoDB. - Verify admin and normal-user
permissions. - Verify poster upload and display. - Verify booking, seat
decrement, cancellation, and seat restoration. - Confirm no secrets are
tracked by Git. - Report honestly what works, what tests passed, and any
remaining limitations.

**Definition of done:** a fully working local MVP implementing every
required feature and endpoint above, backed by MongoDB, with tested
business rules, responsive React UI, setup documentation, and no
deployment work performed.
