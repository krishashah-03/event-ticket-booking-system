# Prompt History (Recovered) – Event Booking System (TDD Kata)

> Reconstructed from the conversation after the original `prompt-history.md` was lost. Prompts 1–34 are listed here in order.
> Prompts are condensed where they were long or pasted; responses are summaries. Logging continues in `prompt-history.md` from Prompt 35.

## Session 1 – 2026-12-12

### Prompt 1 (User)
I'm working on the Event Booking System Kata and creating the TDD architecture module. I have set up the backend folder (Ruby on Rails). Don't modify any env, cache or db related instances.
Create only `spec/models/event_spec.rb`: a test that an event without an `event_code` is invalid. Follow RSpec conventions.
Also create the `prompts/` folder in the root of the repo to keep the AI history exactly as the tool exports or saves it (.md, .json, .jsonl or .txt).

### Response 1 (Claude)
- Created `backend/spec/models/event_spec.rb` (event with `event_code: nil` invalid, "can't be blank") and `prompts/` (with `.gitkeep`). Spec not run (red until the model exists).

### Prompt 2 (User)
Keep saving the prompts history chat in an .md file.

### Response 2 (Claude)
- Created `prompts/prompt-history.md` and agreed to append every prompt/response; saved this as a memory rule.

### Prompt 3 (User)
The test is red; now create the Event model with only the `event_code` attribute needed by the first test.

### Response 3 (Claude)
- Created `app/models/event.rb` (`validates :event_code, presence: true`) and migration `20261212000000_create_events.rb` (event_code only). Migration not run (db off-limits).

### Prompt 4 (User)
Next test: an event cannot be accepted if its `event_code` is used by another event (create "EVT101", then a second with the same code, expect invalid) and it should return an error message.

### Response 4 (Claude)
- Added a uniqueness example expecting "has already been taken" on `event_code`. Test only (red).

### Prompt 5 (User)
Update the model to add a uniqueness validation for `event_code`.

### Response 5 (Claude)
- `validates :event_code, presence: true, uniqueness: true`. No DB unique index yet.

### Prompt 6 (User)
New test: the event must have a name – initially test without a name.

### Response 6 (Claude)
- Added "is invalid without a name" example (`name: nil`, "can't be blank"). Red: no `name` column yet.

### Prompt 7 (User)
Update `event.rb` to make name mandatory and have the test pass with a name.

### Response 7 (Claude)
- `validates :name, presence: true`; migration `20261212000100_add_name_to_events.rb`; updated the uniqueness spec to supply a name.

### Prompt 8 (User)
Next test: category is required, initially with the failure error message.

### Response 8 (Claude)
- Added "is invalid without a category" example (red: no `category` column).

### Prompt 9 (User)
Add failing tests in `event_spec.rb`: venue required (presence error), category required, event date/time required, negative ticket price invalid, negative available seats invalid.

### Response 9 (Claude)
- Added venue, `event_date_time`, `ticket_price` and `available_seats` examples with a shared `valid_attributes`; category test already existed. Column names chosen: `venue`, `event_date_time`, `ticket_price`, `available_seats`.

### Prompt 10 (User)
Update `event.rb` so those five tests pass (venue, category, date/time required; reject negative ticket prices; seats a non-negative integer).

### Response 10 (Claude)
- Presence validations for category/venue/event_date_time; numericality `>= 0` for `ticket_price`; integer `>= 0` for `available_seats`; migration `20261212000200_add_details_to_events.rb`; spec uses shared `valid_attributes`.

### Prompt 11 (User)
Create `models/user_spec.rb` (email_address required, unique email, password required) and `api/auth_spec.rb` (register returns user + token; duplicate email rejected; login returns token; bad credentials rejected, no token; protected endpoint accepts valid token, rejects missing and invalid tokens).

### Response 11 (Claude)
- Wrote both specs (3 model + 7 request examples). Assumptions: JSON bodies with `email_address`/`password`, `Authorization: Bearer`, `GET /api/events` as the protected endpoint.

### Prompt 12 (User)
Implement: User model (email presence/uniqueness, password handling), `Api::AuthController` + routes for register/login/duplicate rejection, token generation/verification in `app/services/json_web_token.rb`, authentication checks in `app/controllers/concerns/authenticatable.rb`; make token tests pass and let protected endpoints use it.

### Response 12 (Claude)
- Enabled `bcrypt`, added `jwt`; `User` with `has_secure_password`; `JsonWebToken` (HS256, 24h); `Authenticatable` concern included in a recreated `ApplicationController`; auth controller; `Api::EventsController#index`; routes; `users` migration. Removed empty stub files that broke Zeitwerk.

### Prompt 13 (User)
Fix the JWT encoding argument error: pass the payload as an explicit hash to `JsonWebToken.encode` in `token_for` without changing the service signature.

### Response 13 (Claude)
- `JsonWebToken.encode({ user_id: user.id })` (braceless hash was treated as keyword arguments in Ruby 3).

### Prompt 14 (User)
In `spec/api/events_spec.rb` add request tests: admin can create, update and delete an event; a regular user cannot. Only tests.

### Response 14 (Claude)
- Six examples (admin 201/200/204; regular user 403 with no change). Assumed a `users.role` attribute.

### Prompt 15 (User)
Add request tests that authenticated users can view upcoming events and search by name.

### Response 15 (Claude)
- Four examples on `GET /api/events` (`?upcoming=true`, `?name=`, empty result, 401 without token).

### Prompt 16 (User)
Implement create, update, delete, upcoming list and search by name; only admins can create/update/delete.

### Response 16 (Claude)
- Events controller actions, `Event` scopes `upcoming`/`search_by_name`, `User#admin?`, role migration `20261212000400_add_role_to_users.rb`, routes.

### Prompt 17 (User)
Repeated the Prompt 16 request.

### Response 17 (Claude)
- Verified it was already implemented; no changes.

### Prompt 18 (User)
In `spec/api/bookings_spec.rb` add a request test: a logged-in user can book tickets for an upcoming event, booking saved with the correct total price and available seats decrease.

### Response 18 (Claude)
- One example (`POST /api/bookings`, 3 tickets × 25.50 = 76.50, seats 10 → 7).

### Prompt 19 (User)
Pasted rspec output (29 examples, 1 failure `uninitialized constant Booking`) and asked for help fixing it.

### Response 19 (Claude)
- Added `Booking` model, migration `20261212000500_create_bookings.rb`, `Api::BookingsController#create` (locking, seat check, transaction), route, `User has_many :bookings`.

### Prompt 20 (User)
Repeated the Prompt 18 request. → Already existed; no change.

### Prompt 21 (User)
Add a request test that a user cannot book more tickets than available (rejected, seats unchanged).

### Response 21 (Claude)
- Added the overbooking example (quantity 11 of 10 → 422, seats still 10).

### Prompt 22 (User)
Repeated the booking implementation request. → Already implemented; no change.

### Prompt 23 (User)
Add a test: a user can cancel their own booking before the event starts (marked cancelled, seats returned); another user cannot cancel it.

### Response 23 (Claude)
- Two examples for cancelling (owner 200 / other user 403). Assumed `bookings.status`.

### Prompt 24 (User)
In `events_spec.rb`, add a test that an admin can add seats to an event and a regular user cannot; check the seat count increases.

### Response 24 (Claude)
- Two examples for add seats (admin 70 seats after +20; regular user 403).

### Prompt 25 (User)
Implement booking cancellation and seat management (own eligible bookings only, restore seats; admin-only seat additions).

### Response 25 (Claude)
- `BookingsController#cancel`, `EventsController#add_seats`, routes, migration `20261212000600_add_status_to_bookings.rb`.

### Prompt 26 (User)
Event API per the assessment: admin create/update/delete; authenticated users view upcoming events by default; search by name, venue, category, date range, price range; combinable filters; `GET /api/events/search`; keep architecture.

### Response 26 (Claude)
- New scopes (venue, category, date range, price range), shared `filter_events`, `index` upcoming by default, `search` action, invalid date → 422; 4 search specs.

### Prompt 27 (User)
Booking API requirements: `POST /api/events/:id/book` with `tickets`; validations; keep locking; `GET /api/bookings/me`; `POST /api/bookings/:id/cancel`; `POST /api/events/:id/add-seats` admin-only; update routes and specs.

### Response 27 (Claude)
- Routes and `BookingsController` reworked (`create` takes event from URL, strict `tickets` validation, `me`, cancel with booking row lock); specs updated and extended.

### Prompt 28 (User)
Find/fix missing issues and tests: `booking_spec.rb` (quantity validation, total price), price retained after ticket price changes, invalid seat additions, registration cannot assign admin. No implementation changes.

### Response 28 (Claude)
- Added the tests. Flagged two real bugs: total price recalculated on every save, and `add_seats` accepting decimals via `to_i`.

### Prompt 29 (User)
Fix those: calculate price only on create; strict positive whole-number seat validation (422 otherwise).

### Response 29 (Claude)
- `before_validation :calculate_total_price, on: :create`; `add_seats` accepts only positive integers or integer strings.

### Prompt 30 (User)
Pasted `db:migrate` connection error; psql works but Rails fails.

### Response 30 (Claude)
- Diagnosed `password authentication failed` (the `.env` password didn't match the role); no changes made.

### Prompt 31 (User)
Bug: deleting an event with bookings crashes. Write a failing test and commit, then fix with a clear 422; co-author line on each commit.

### Response 31 (Claude)
- Commit `09e3186` (failing test) and `51f36f1` (fix: `has_many :bookings, dependent: :restrict_with_error`, destroy returns 422 "Event cannot be deleted because it has bookings").

### Prompt 32 (User)
Add a unique index on `event_code` via migration plus tests for duplicate codes on create and update (PUT); TDD.

### Response 32 (Claude)
- Tests first (model DB constraint, POST/PUT duplicates, race); migration `20261212000700_add_unique_index_to_events_event_code.rb`; `rescue_from ActiveRecord::RecordNotUnique` → 422.

### Prompt 33 (User)
Before the frontend: CORS via rack-cors (`FRONTEND_ORIGIN`); login/register return user id/email/role + token; `GET /api/auth/me`; bookings include event details, `cancellable`, newest first; test database `event_booking_test`; idempotent seeds (admin, user, ~8 upcoming events across concert/conference/sports/theatre, one past, one sold out). Tests first; keep paths and parameter names; report seeded logins.

### Response 33 (Claude)
- Implemented all five with tests first. Seeded logins: `admin@example.com` / `Admin@123`, `user@example.com` / `User@123`.

### Prompt 34 (User)
Allow the tests to pass; make the db/specs updates in the model.

### Response 34 (Claude)
- Found `event_booking_test` didn't exist; ran `RAILS_ENV=test bin/rails db:create db:schema:load`; 86 examples, 0 failures; no app/spec changes.
