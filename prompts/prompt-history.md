# Prompt History – Event Booking System (TDD Kata)

> Earlier entries (Prompts 1–34) were lost when the `prompts/` folder disappeared from the working tree; logging resumes here.

### Prompt 35 (User)
Wire up Tailwind via `@tailwindcss/vite` in `vite.config.js` and `@import "tailwindcss";` in `index.css`; configure Vitest with jsdom and jest-dom in `vite.config.js`; remove the Vite demo content.

### Response 35 (Claude)
- Test first: `frontend/src/App.test.jsx` (heading renders, uses jest-dom); confirmed red before config.
- `vite.config.js`: added `tailwindcss()` plugin and `test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' }` (imports `defineConfig` from `vitest/config`).
- `src/setupTests.js` imports `@testing-library/jest-dom/vitest`; `src/index.css` is now only `@import "tailwindcss";`; `package.json` gets a `test` script.
- Removed demo: `App.css`, `src/assets/*`, `public/icons.svg`; `App.jsx` is a minimal Tailwind heading; page title set to "Event Booking System".
- Verified: `vitest run` passes (1 test), `vite build` succeeds.

### Prompt 36 (User)
Create an axios API client (`VITE_API_URL`, default http://localhost:3000, Bearer token on every request, 401 clears login and redirects to login); authentication against the Rails API (register/login/me, `errors` array or `error` string, token + user in an auth context and localStorage, token checked with `/api/auth/me` on load); register and login pages (labels, validation, loading state, links); routes (/login, /register guests only; /events, /bookings, /admin protected, admin role for /admin, root redirects); navbar (EventHub, Events, My Bookings, Admin for admins, email + role badge, logout, hamburger on mobile); clean modern responsive design; tests first for the login form and protected/admin routes; folders api, context, components, pages, routes.

### Response 36 (Claude)
- Tests first (red): `LoginPage.test.jsx`, `routes/AppRoutes.test.jsx`, `api/client.test.js`; then implemented; added `RegisterPage.test.jsx` and replaced the old `App.test.jsx` with navbar/app tests.
- `src/api`: `client.js` (baseURL, Bearer interceptor, 401 interceptor only when a token was sent, `setUnauthorizedHandler`), `auth.js`, `storage.js`.
- `src/context`: `authContext.js`, `AuthProvider.jsx` (token/user/loading, verifies saved token via `/api/auth/me`, login/register/logout), `useAuth.js`.
- `src/components`: `Navbar`, `FormField`, `Alert`, `AuthLayout`, `SubmitButton`, `PageShell`, `LoadingScreen`; `src/pages`: Login, Register, Events/Bookings/Admin placeholders; `src/routes`: `AppRoutes`, `ProtectedRoute`, `GuestRoute`; `src/utils`: `errors.js`, `validation.js`.
- Register success: toast "Account created successfully. Please log in." then `/login`.
- Result: 33 Vitest tests pass; `vite build` succeeds. `frontend/.env.example` is UTF-16 encoded (left untouched).

### Prompt 37 (User)
The previous prompts were lost; create a new md file and add the lost ones.

### Response 37 (Claude)
- Created `prompts/prompt-history-recovered.md` with reconstructed Prompts 1–34 (condensed prompts, summarised responses). This file continues from Prompt 35.

### Prompt 38 (User)
Build the events page only (no booking yet): load upcoming events from `GET /api/events`; responsive card grid (1/2/3 columns) with colored category badge, name, venue, formatted date/time, price in rupees, seats left, "Sold out" and "Few left" (<= 10) badges and a marked spot for the future Book button; search/filter bar (name, venue, category dropdown, start/end date, min/max price, Clear filters) calling `GET /api/events/search` with `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price` (YYYY-MM-DD dates) or `GET /api/events` when empty; debounced typing; filters collapse behind a "Filters" toggle on mobile; header with title/subtitle, loading skeletons, empty state with clear button, API errors as toast. Tests first for the event card and the filter params; API calls in `api/`; small reusable components.

### Response 38 (Claude)
- Tests first (red): `EventCard.test.jsx`, `eventFilters.test.js`, `EventFilters.test.jsx`, `EventsPage.test.jsx`.
- `api/events.js` (`getEvents`, `searchEvents`); `utils/eventFilters.js` (`EMPTY_FILTERS`, `buildSearchParams`, `hasActiveFilters`); `utils/format.js` (`formatEventDate`, `formatPrice`).
- `components/events/`: `EventCard`, `CategoryBadge`, `EventCardSkeleton`, `EventGrid`, `EventFilters`, `EmptyState`; `PageShell` gained a `subtitle`; `pages/EventsPage.jsx` (400 ms debounce, immediate clear, toast on error).
- `setupTests.js` gets a `matchMedia` stub (jsdom lacks it; react-hot-toast uses it).
- Result: 65 Vitest tests pass, `oxlint` clean, `vite build` succeeds. Not checked in a browser against the live API.

### Prompt 39 (User)
Add booking to each event card: quantity picker (min 1, max seats left) + Book button, both disabled when sold out or started with the reason on the button and in a tooltip; confirmation modal (event name, date, venue, tickets, price per ticket, total, Cancel / Confirm booking); on confirm `POST /api/events/:id/book` with `{ tickets: n }`, loading state, no double submit; on success a toast with the total and a My Bookings link, close modal, reduce the card's seats immediately, reset picker; on error show the API message in a toast and re-fetch events; accessible modal (Escape, outside click, focus kept inside, mobile friendly). Tests first; booking API call in `api/`; reusable modal component.

### Response 39 (Claude)
- Tests first (red): `api/bookings.test.js`, `components/Modal.test.jsx`, `components/events/BookingControls.test.jsx`, new booking cases in `EventsPage.test.jsx`; adjusted two `EventCard` tests (the "Sold out" badge now shares text with the button; the book slot now holds the controls).
- `api/bookings.js` (`bookEvent`); `components/Modal.jsx` (portal, `role="dialog"`, Escape, backdrop click, focus trap, focus restore, scroll lock, `dismissible` flag, bottom-sheet on mobile); `components/events/`: `QuantityPicker`, `BookingModal`, `BookingControls`, `BookingSuccessToast`; `utils/format.js` gained `hasEventStarted`.
- `EventsPage`: `handleBooked` reduces seats locally; `refreshEvents` quietly re-fetches after a failed booking.
- Result: 89 Vitest tests pass, `oxlint` clean, `vite build` succeeds. Not exercised in a browser against the live API.

### Prompt 40 (User)
Build the My Bookings page at `/bookings`: load `GET /api/bookings/me`; each booking as a table row (desktop) or stacked card (mobile) with event name + category badge, venue, event date/time, tickets, price per ticket, total paid, booked-at, status chip (green Confirmed / grey Cancelled), extra "Event passed" label for confirmed past events, cancelled/past faded; Cancel button only when `cancellable`, opening a confirmation modal (reused `Modal`) stating how many tickets will be returned; on confirm `POST /api/bookings/:id/cancel`, loading state on that booking's button only, update in place + success toast, API message toast on error; summary (active bookings, tickets held) and All/Active/Cancelled tabs; skeletons; empty state with "Browse events" to `/events`. Tests first.

### Response 40 (Claude)
- Tests first (red: 19 failing): `api/bookings.test.js` (new calls), `utils/bookings.test.js`, `pages/BookingsPage.test.jsx` (cancel button only when cancellable, status chips, fading, summary, tabs, empty state, cancel flow incl. per-booking loading and error, desktop table).
- `api/bookings.js` gained `getMyBookings`, `cancelBooking`; `utils/bookings.js` (`filterBookings`, `summarizeBookings`, `isEventPassed`, `isActive`, `isFaded`); `utils/format.js` `formatBookedAt`; `hooks/useMediaQuery.js` (renders only the table or the cards, not both).
- `components/bookings/`: `StatusChip`, `CancelButton`, `BookingCard`, `BookingsTable`, `BookingSkeleton`, `BookingsSummary`, `BookingTabs`, `CancelBookingModal`, `BookingsEmptyState`; `pages/BookingsPage.jsx`.
- "Active" = confirmed and event not yet started (so past confirmed bookings are not counted in the summary).
- Result: 114 Vitest tests pass, `oxlint` clean, `vite build` succeeds. Not exercised in a browser against the live API.

### Prompt 41 (User)
Build the admin panel at `/admin` (route protection already exists): management table of upcoming events from `GET /api/events` (code, name, category badge, venue, date/time, price, seats, actions; stacked cards on mobile), "New Event" button, search by name or code, stat cards (upcoming events, seats available, sold out); one reusable `EventForm` in a modal for create and edit (category dropdown, datetime-local converted to ISO and back to local, client validation: all required, price >= 0, whole-number seats >= 0, future date on create, server `errors` shown in the form); create `POST /api/events`, edit `PUT /api/events/:id`, delete with confirmation modal (`DELETE`, 422 shown as a toast and event kept), Add Seats modal (`POST /api/events/:id/add-seats` with `{ seats }`, whole number >= 1); table updates without reload, success toasts, button loading states, reuse modal/toast. Tests first.

### Response 41 (Claude)
- Read the event controller from the `backend` branch (this branch has no backend code) to confirm the response shapes and that `add-seats` takes `seats`.
- Tests first (red): `api/events.test.js`, `utils/eventForm.test.js`, `components/admin/EventForm.test.jsx`, `pages/AdminPage.test.jsx`.
- `api/events.js` gained `createEvent`, `updateEvent`, `deleteEvent`, `addSeats`; `utils/eventForm.js` (validation, payload, ISO <-> local conversion); `components/admin/`: `EventForm`, `EventFormModal`, `DeleteEventModal`, `AddSeatsModal`, `EventActions`, `AdminStats`, `AdminEventsTable`, `AdminEventCard`; `pages/AdminPage.jsx`.
- Categories are sent capitalised ("Concert") to match the seed data; editing matches existing values case-insensitively.
- React Compiler gotcha: `form.event` read in a handler while `form` was null threw during render; fixed with `form?.event`.
- Result: 150 Vitest tests pass, `oxlint` clean, `vite build` succeeds. Not exercised in a browser against the live API.

### Prompt 42 (User)
Quick polish pass, no new features and no API behaviour changes: 404 page with a button back to Events; consistent spacing/headings/colours and shared components for repeated styles; check 375px width (tables, modals, filters, navbar); loading state + no double-click on every API button, skeleton + empty state on every list; footer, proper page title and favicon; accessibility basics; remove console.logs, unused files/imports; run the linter.

### Response 42 (Claude)
- Tests first: 404 page (logged out and logged in), footer, document title.
- New: `NotFoundPage` (unknown routes no longer silently redirect), `Footer`, `usePageTitle` (every page sets "<Title> · EventHub"), `Badge` (category, status, role and seat badges), `utils/styles.js` (`buttonClasses`, `INPUT_CLASSES`) now used by every button, link-button, input and select; `Modal` gained `size` (event form uses the wide one).
- `index.html` title/description/theme colour; Vite bolt favicon replaced with an EventHub ticket icon; Vite README replaced; stray `src/node_modules/.vite` removed; skeletons `aria-hidden`; focus ring on the toast link; admin stat cards compact on mobile.
- Audit: no `console.*`, no unused files or imports (oxlint clean); all API buttons already had loading + disabled states; all lists already had skeletons and empty states; no `<img>` in the app (so no alt text needed).
- Result: 154 Vitest tests pass, `oxlint` clean, `vite build` succeeds. The 375px check was a code review (no browser available here); not exercised against the live API.
