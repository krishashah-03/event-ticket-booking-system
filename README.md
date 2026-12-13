# EventHub — Event Ticket Booking System

A full-stack event ticket booking application built for the **Incubyte TDD Kata**. Users can register, log in, browse and search upcoming events, book tickets, and manage their bookings. Admins can create, update and delete events and add seats.

The backend is a Rails 8.1 JSON API backed by PostgreSQL with JWT authentication. The frontend is a React single-page application styled with Tailwind CSS. Both were built test-first.

> **Live demo:** _<!-- TODO: frontend URL -->_ · **API:** _<!-- TODO: backend URL -->_

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [API Reference](#api-reference)
5. [Business Rules](#business-rules)
6. [Getting Started](#getting-started)
7. [Running Tests](#running-tests)
8. [Test Report](#test-report)
9. [Screenshots](#screenshots)
10. [TDD Approach](#tdd-approach)
11. [My AI Usage](#my-ai-usage)

---

## Features

### For users
- Register a new account, then log in (JWT-based session)
- Browse all upcoming events on a responsive dashboard
- Search and filter events by name, venue, category, date range and price range
- Choose how many tickets to book; the **Book** button is disabled when an event is sold out or has already started
- Confirmation step showing the total price before booking
- **My Bookings** page listing all bookings with status, and a **Cancel** button on bookings that can still be cancelled

### For admins
- Create, edit and delete events through a modal form with validation
- Add seats to an existing event
- Overview stats (upcoming events, seats available, sold-out events)
- Clear error messages, e.g. duplicate event code, or deleting an event that already has bookings

### General
- Role-based routing (guest / user / admin)
- Automatic logout when a token expires or is invalid
- Loading skeletons, empty states, toasts and a 404 page
- Fully responsive, from mobile to desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Ruby on Rails 8.1 (API mode), Ruby 3.4 |
| Database | PostgreSQL |
| Auth | JWT (`jwt` gem) + `has_secure_password` (bcrypt) |
| Backend tests | RSpec (request + model specs), SimpleCov |
| Frontend | React, Vite, Tailwind CSS v4, React Router, Axios, react-hot-toast |
| Frontend tests | Vitest, React Testing Library, jsdom |

---

## Project Structure

```
.
├── backend/                     # Rails 8.1 API
│   ├── app/
│   │   ├── controllers/
│   │   │   ├── api/             # auth, events, bookings controllers
│   │   │   └── concerns/        # Authenticatable (JWT guard)
│   │   ├── models/              # User, Event, Booking
│   │   └── services/            # JsonWebToken
│   ├── config/
│   ├── db/                      # migrations, schema, seeds
│   ├── spec/
│   │   ├── api/                 # request specs
│   │   └── models/              # model specs
│   └── test-report.txt
├── frontend/                    # React + Vite + Tailwind SPA
│   ├── src/
│   │   ├── api/                 # axios client + resource modules
│   │   ├── components/          # reusable UI (cards, modals, forms, navbar)
│   │   ├── context/             # AuthContext
│   │   ├── pages/               # Login, Register, Events, MyBookings, Admin, NotFound
│   │   └── routes/              # protected / admin route guards
│   └── test-report.txt
├── docs/screenshots/
├── prompts/                     # unedited AI chat history
└── README.md
```

---

## API Reference

Base URL: `http://localhost:3000`

All endpoints except register and login require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register with `{ email_address, password }` |
| POST | `/api/auth/login` | Public | Log in, returns `{ token, user }` |
| GET | `/api/auth/me` | User | Current logged-in user |
| GET | `/api/events` | User | List upcoming events |
| GET | `/api/events/search` | User | Filter by `name`, `venue`, `category`, `start_date`, `end_date` (YYYY-MM-DD), `min_price`, `max_price` |
| POST | `/api/events` | Admin | Create an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event (rejected if it has bookings) |
| POST | `/api/events/:id/add-seats` | Admin | Add seats, body `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | Book tickets, body `{ "tickets": 2 }` |
| GET | `/api/bookings/me` | User | The logged-in user's bookings (newest first) |
| POST | `/api/bookings/:id/cancel` | Owner | Cancel a booking |

**Event fields:** `id`, `event_code`, `name`, `venue`, `category` (concert / conference / sports / theatre), `event_date_time`, `ticket_price`, `available_seats`

**Error format:** `{ "errors": ["message", ...] }`, or `{ "error": "message" }` for authentication failures. Status codes: `401` unauthenticated, `403` forbidden, `404` not found, `422` validation or business-rule failure.

---

## Business Rules

| Rule | How it is enforced |
|---|---|
| **Unique event code** | Model uniqueness validation **and** a unique database index. Duplicate codes on create or update return `422` with "Event code has already been taken". |
| **Ticket count** | Must be a whole number ≥ 1 and ≤ seats available. Invalid requests return `422`, and seats are left unchanged. |
| **No past events** | Events whose date/time has passed cannot be booked. |
| **No overselling** | Booking runs in a database transaction with a row lock on the event, so concurrent bookings cannot oversell seats. |
| **Booking record** | Stores user, event, ticket count, total price (ticket price at booking time × tickets), booking timestamp, and status (`confirmed` / `cancelled`). Later price changes do not affect existing bookings. |
| **Cancellation** | Only the booking's owner can cancel, only before the event starts, and only once. Cancelling returns the tickets to the event's available seats. |
| **Admin-only actions** | Creating, updating and deleting events and adding seats return `403` for non-admin users. Users cannot assign themselves the admin role at registration. |
| **Safe deletion** | Events that have bookings cannot be deleted (`422`), which keeps booking history intact. |

---

## Getting Started

### Prerequisites
- Ruby 3.4.x and Bundler
- PostgreSQL 14+
- Node.js 20+ and npm

### 1. Clone the repository
```bash
git clone https://github.com/krishashah-03/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env          # set POSTGRES_USER and POSTGRES_PASSWORD
bundle install
bin/rails db:create db:migrate db:seed
bin/rails server              # http://localhost:3000
```

### 3. Frontend setup
In a new terminal:
```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:3000
npm install
npm run dev                   # http://localhost:5173
```

### Seeded accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| User | `user@example.com` | `User@123` |

The seeds also create sample upcoming events across all categories, plus one past event and one sold-out event, so the disabled-booking states can be tested.

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD` | backend `.env` | Local database credentials |
| `DATABASE_URL` | backend (production) | Production database connection |
| `RAILS_MASTER_KEY` | backend (production) | Decrypts Rails credentials (JWT signing key) |
| `FRONTEND_ORIGIN` | backend | Allowed CORS origin(s), comma-separated |
| `VITE_API_URL` | frontend `.env` | Backend API base URL |

---

## Running Tests

**Backend** (needs PostgreSQL running; uses a separate `event_booking_test` database):
```bash
cd backend
RAILS_ENV=test bin/rails db:create db:schema:load   # first time only
bundle exec rspec
```

**Frontend:**
```bash
cd frontend
npm test
```

---

## Test Report

### Backend: RSpec
- **Examples:** `86 examples, 0 failures`
- **Line coverage (Ruby `Coverage`, `app/` only):** `99.44%` (177 of 178 lines)
- Full report: [`backend/test-report.txt`](backend/test-report.txt)

Coverage includes:
- **Auth:** registration, duplicate email, role escalation prevention, login, invalid credentials, token validation
- **Events:** admin-only CRUD, duplicate event code on create and update, deleting events with bookings, add-seats validation, search by every filter and combinations, upcoming-only listing
- **Bookings:** successful booking, seat decrement, invalid ticket counts, overbooking, past events, user-scoped listing, cancellation ownership, double cancellation, cancellation after the event starts
- **Models:** validations, total price calculation, price snapshot, database-level uniqueness

### Frontend: Vitest
- **Tests:** `154 passed` (18 test files)
- Full report: [`frontend/test-report.txt`](frontend/test-report.txt)

Coverage includes login form validation, route protection, event card badges, search parameter building, Book button disabled states, quantity limits, booking totals, cancel visibility, and admin form validation and payloads.

---

## Screenshots

<!-- TODO: add images to docs/screenshots/ -->

| Login | Events dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/events.png) |

| Booking confirmation | My Bookings |
|---|---|
| ![Booking](docs/screenshots/booking.png) | ![My Bookings](docs/screenshots/my-bookings.png) |

| Admin panel | Mobile view |
|---|---|
| ![Admin](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## TDD Approach

The backend was built following **Red → Green → Refactor**:

1. **Red:** write a failing spec describing the behaviour (e.g. "rejects tickets=0 without changing seats") and commit it.
2. **Green:** write the minimum code to make it pass and commit it.
3. **Refactor:** clean up while keeping the suite green.

The commit history follows this pattern (`test:` → `feat:` / `fix:` → `refactor:`). Request specs cover every endpoint and business rule from the kata. Model specs cover validations and database constraints. Gaps found during review, such as deleting an event that has bookings and enforcing event-code uniqueness at the database level, were also fixed test-first: a failing spec came before each fix.

The frontend followed the same approach for its core logic. Tests for form validation, route guards and booking rules were written before the components.

---

## My AI Usage

### Tools used
- **Claude Code**: used inside the repository for implementation, writing specs, running the test suite, and debugging.
- **Claude (chat)**: used outside the codebase to review and plan.

### How I used them
- **Understanding the requirements:** I used Claude chat to break the kata into endpoints, business rules and frontend features before writing code.
- **Backend (test-first):** I asked Claude Code to write failing RSpec specs for each requirement first, then the implementation to make them pass. I ran the suite at each step and committed the red and green stages separately.
- **Validation and review:** once the backend was done, I uploaded the code and the assignment PDF to Claude chat and asked it to check every requirement. It found real issues: deleting an event with bookings caused a 500 error, event-code uniqueness was missing at the database level, CORS was disabled, login didn't return the user's role, and the test and development databases were shared. I then had Claude Code fix each one test-first.
- **Debugging:** Claude Code traced a misleading "server closed the connection" error to a missing test database.
- **Frontend:** I planned the UI feature by feature with Claude chat (auth → events and search → booking → My Bookings → admin → polish). I gave Claude Code one natural-language prompt per feature, checked each one in the browser, and committed before moving on.
- **Docs:** Claude helped draft this README. I reviewed and completed the project-specific details.

Every commit where AI was used includes a `Co-authored-by` trailer. The full, unedited chat history is in [`prompts/`](prompts/).

### Reflection
AI made me much faster on boilerplate, spec scaffolding and UI work, and it let me build a full-stack app within a tight deadline. The most valuable use was **review, not generation**. Having a second pass check my backend against the specification caught bugs my own tests had missed, because I had never written a test for those cases.

I also learned that AI output has to be directed and verified. I kept control by deciding the order of work, giving one focused prompt at a time, reading the generated code, running the tests after each step, and checking every feature in the browser beforeSave the 6 screenshots in docs/screenshots/ as login.png, events.png, booking.png, my-bookings.png, admin.png and mobile.png.
Put this chat, unedited, into prompts/ committing. AI accelerated the work, but I stayed responsible for the design decisions, the correctness checks and the final result.