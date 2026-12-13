# Event Ticket Booking System

A full-stack event discovery and ticket booking SPA for users and administrators.

## Objectives

- Provide secure registration and JWT authentication.
- Search and browse upcoming events.
- Make atomic, oversell-safe bookings and cancellations.
- Give administrators event CRUD, seat management, and booking statistics.

## Features

- User registration and login
- Role-based admin authorization
- Event search, filters, pagination, and sorting
- Ticket booking and booking history
- Owner-only cancellation with seat restoration
- Admin event create/update/delete/add-seats
- Responsive React UI and admin dashboard

## Technology Stack

Backend: Node.js, TypeScript, Express, PostgreSQL, Prisma, JWT, bcrypt, Zod, Swagger.

Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Lucide.

Testing: Vitest, Supertest, React Testing Library.

## Architecture

The monorepo separates HTTP concerns (`controllers`/`routes`) from business logic (`services`) and database access (`repositories`). Prisma transactions and conditional updates prevent overselling and duplicate seat restoration.

Bookings preserve `totalPrice` as a snapshot; events use `Restrict` deletion so booking history cannot be orphaned.

## Database Schema

- `User`: id, name, unique email, password hash, role, timestamps
- `Event`: id, unique eventCode, event fields, Decimal ticket price, seat totals, timestamps
- `Booking`: id, user/event foreign keys, ticket count, Decimal total price, status, timestamps

Money uses `DECIMAL(10,2)` and all Prisma `DateTime` values use UTC-compatible ISO values.

## Project Structure

```text
event-ticket-booking/
├── backend/
├── frontend/
├── prompts/
├── screenshots/
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 20+
- npm
- PostgreSQL 16+
- Docker Desktop (optional)

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Backend URL: `http://localhost:4000`

Health endpoint: `GET /api/health`

Swagger: `http://localhost:4000/api/docs`

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend URL: `http://localhost:5173`

## PostgreSQL and Docker

Docker option:

```bash
docker compose up -d postgres
```

The Compose database uses `event_ticket_booking`, user `postgres`, and password `postgres`.

Without Docker, create a local database and set `DATABASE_URL` in `backend/.env`.

## Environment Variables

Backend:

```text
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/event_ticket_booking?schema=public
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
ADMIN_BOOTSTRAP_TOKEN=replace-with-a-long-random-bootstrap-token
ADMIN_SEED_EMAIL=admin@example.com
ADMIN_SEED_PASSWORD=replace-with-a-strong-password
ADMIN_SEED_NAME=System Administrator
```

Frontend:

```text
VITE_API_URL=http://localhost:4000/api
```

Never commit `.env` files or real secrets.

## Admin Bootstrap

Set `ADMIN_BOOTSTRAP_TOKEN` in the backend environment, then send it in `x-admin-bootstrap-token` to:

```bash
POST /api/auth/bootstrap-admin
```

Only one administrator can be bootstrapped. An existing admin blocks further bootstrap attempts.

Alternatively, set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`, then:

```bash
cd backend
npm run prisma:seed
```

To add the sample Music, Conference, Sports, and Arts events:

```bash
cd backend
npm run prisma:seed:events
```

This is safe to rerun: existing sample event codes are left unchanged, including their current availability after bookings.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/bootstrap-admin`
- `GET /api/events`
- `GET /api/events/search`
- `GET /api/events/:id`
- `POST /api/events`
- `PUT /api/events/:id`
- `DELETE /api/events/:id`
- `POST /api/events/:id/add-seats`
- `POST /api/events/:id/book`
- `GET /api/bookings/me`
- `POST /api/bookings/:id/cancel`
- `GET /api/admin/stats`

## Testing

```bash
npm test --prefix backend
npm test --prefix frontend
npm run build --prefix backend
npm run build --prefix frontend
```

### Actual Test Report

- Backend: 36 tests passed across authentication, events, bookings, concurrency, and admin statistics.
- Frontend: 3 React Testing Library tests passed.
- Backend TypeScript build: passed.
- Frontend Vite production build: passed.
- Real PostgreSQL concurrency tests were included and passed.

No coverage percentage is claimed because coverage was not generated.

## Screenshots

Screenshots were not generated or claimed in this phase. The `screenshots/` directory is reserved for verified application captures.

# My AI Usage

AI tools used:

- Copilot SDK in VS Code for architecture, implementation, tests, debugging, documentation, and security review.

How AI helped:

- Architecture: proposed a monorepo, layered backend, Prisma schema, and transaction-based seat handling.
- Tests: wrote RED/GREEN test cases and real PostgreSQL concurrency coverage.
- Debugging: identified Express 5 query typing, route mounting, test cleanup, and security configuration issues.
- Implementation: generated and refactored backend/frontend modules under the incremental phase workflow.

Implementation decisions I made:

- The project owner approved each phase before implementation continued.
- PostgreSQL was used as the local database and `Restrict` foreign keys preserve booking history.
- The first-admin bootstrap requires an explicit environment token.
- Live test records were removed after verification.

Review and validation:

- Every phase was built and tested with available local commands.
- Generated code was reviewed, corrected where builds or tests exposed issues, and committed as real commits.

Personal reflection:

AI-assisted development accelerated repetitive setup and test generation, but verification remained essential: actual migrations, live API calls, builds, and concurrency tests determined whether features were complete.

## Future Improvements

- Add payment-provider integration.
- Add event images and object storage.
- Add email notifications.
- Add refresh tokens and finer session revocation.
- Add cache and horizontal rate-limit storage.
- Generate screenshots and add end-to-end Playwright coverage.
# Event-Ticket-Booking-System
