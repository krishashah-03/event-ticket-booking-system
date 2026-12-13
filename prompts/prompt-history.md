# Prompt History – Event Booking System (TDD Kata)

## Session 1 – 2026-12-12

### Prompt 1 (User)
I'm currently working on the Event Booking System Kata and creating the TDD architecture module.
I have set up the backend folder. Don't modify any env or cache or db related instances.
The backend is in Ruby on Rails.
Create only `spec/models/event_spec.rb`.
Initially I just want to have the test written for the event that event must have the event_code,
so write the test that verifies an event without an event_code is invalid. Follow RSpec conventions.

Also create the `prompts/` folder in the root of the event booking repo to put the AI history exactly as tool
exports or saves it (for example .md, .json, .jsonl or .txt files).

### Response 1 (Claude)
- Created `backend/spec/models/event_spec.rb` with one example: an `Event` with `event_code: nil` is invalid and
  has the error "can't be blank" on `event_code`.
- Created `prompts/` (with `.gitkeep`).
- Spec not run. It fails until the `Event` model exists (expected red step in TDD).
- No env, cache or db files touched.

### Prompt 2 (User)
Keep saving the prompts history chat in .md file

### Response 2 (Claude)
- Created this file (`prompts/prompt-history.md`) and will append each new prompt and response to it.

### Prompt 3 (User)
The test is failing as red, now create the event model, include only the event_code attribute required for the
current event_code rspec test that was written initially.

### Response 3 (Claude)
- Created `backend/app/models/event.rb` with `validates :event_code, presence: true`.
- Created migration `backend/db/migrate/20261212000000_create_events.rb` (events table, `event_code` string only).
- Did not run the migration, since db changes were off-limits earlier. Run `rails db:migrate` (and `RAILS_ENV=test rails db:migrate` or `rails db:test:prepare`) to go green.

### Prompt 4 (User)
Next create the next test in event_spec.rb: an event cannot be accepted if its event_code is being used by another
event. Create the first event with event_code "EVT101", create a second event with the same event_code, expect the
second event to be invalid, and it should return an error message.

### Response 4 (Claude)
- Added a uniqueness example to `backend/spec/models/event_spec.rb`: creates `EVT101`, builds a duplicate, expects it
  to be invalid with the error "has already been taken" on `event_code`.
- Test only, model not changed, so it is expected to fail (red) until `validates :event_code, uniqueness: true` is added.

### Prompt 5 (User)
The test is failing, now update the model to ensure the event_code is unique and add a uniqueness validation for event_code.

### Response 5 (Claude)
- Updated `backend/app/models/event.rb` to `validates :event_code, presence: true, uniqueness: true`.
- Spec not run. No db changes (no unique index added; can be added in a migration if wanted).

### Prompt 6 (User)
Add the new test: the event must have the name - initially test this without a name.

### Response 6 (Claude)
- Added an example to `backend/spec/models/event_spec.rb`: an `Event` with `event_code: 'EVT101'` and `name: nil` is invalid
  with "can't be blank" on `name`.
- Test only. Expected red: there is no `name` column or validation yet (will raise `unknown attribute 'name'` until added).

### Prompt 7 (User)
Now update event.rb to make the name a mandatory field and the test should pass with a name.

### Response 7 (Claude)
- Added `validates :name, presence: true` to `backend/app/models/event.rb`.
- Added migration `backend/db/migrate/20261212000100_add_name_to_events.rb` (`name` string column), since the table had none. Not run.
- Updated the uniqueness spec to pass a `name` for both events, since `Event.create!` now requires one.

### Prompt 8 (User)
Create the next test: the category is required, initially with the failure error message.

### Response 8 (Claude)
- Added an example to `backend/spec/models/event_spec.rb`: an `Event` with `event_code`, `name` and `category: nil` is invalid
  with "can't be blank" on `category`.
- Test only. Expected red: no `category` column or validation yet (raises `unknown attribute 'category'`).

### Prompt 9 (User)
Work on the following tests, which should initially fail, in event_spec.rb:
1) Event without a venue is invalid with a presence error on venue.
2) Event without a category is invalid with a presence error on category.
3) Event without its event date/time is invalid.
4) A negative ticket price makes an Event invalid.
5) An Event with negative available seats is invalid.

### Response 9 (Claude)
- Added to `backend/spec/models/event_spec.rb` (in a `with the remaining required attributes` context using a shared `valid_attributes`):
  venue presence, event_date_time presence, negative `ticket_price`, negative `available_seats`
  (numericality errors "must be greater than or equal to 0").
- Category test (item 2) already existed from Prompt 8, so it was not duplicated.
- Test only. Expected red: columns `category`, `venue`, `event_date_time`, `ticket_price`, `available_seats` and their validations don't exist yet.

### Prompt 10 (User)
Now update these 5 tests with the update in event.rb: venue required, category required, date/time required,
reject negative ticket prices, and seats must be a non-negative integer.

### Response 10 (Claude)
- `backend/app/models/event.rb`: added presence validations for `category`, `venue`, `event_date_time`; numericality `>= 0` for
  `ticket_price`; integer `>= 0` numericality for `available_seats`.
- Added migration `backend/db/migrate/20261212000200_add_details_to_events.rb` (category, venue, event_date_time, ticket_price decimal(10,2), available_seats integer). Not run.
- Spec: moved `valid_attributes` to the top of `describe 'validations'` and used it in the uniqueness test, since creating an event now requires all fields.
- Note: ticket_price and available_seats are implicitly required (numericality rejects nil).

### Prompt 11 (User)
Create the set of rspec tests. In models/user_spec.rb: (1) user without an email_address is invalid, (2) two users cannot have
the same [email], (3) user cannot be created without a password. In auth_spec.rb: POST /api/auth/register creates a user and
returns a token; registering with a used email is rejected with an error; POST /api/auth/login with correct credentials returns a
token; incorrect credentials are rejected with no token; a protected endpoint accepts a valid token, rejects no token and
rejects an invalid token.

### Response 11 (Claude)
- Wrote `backend/spec/models/user_spec.rb` (3 examples; interpreted the garbled item 2 as duplicate `email_address`).
- Wrote `backend/spec/api/auth_spec.rb` (7 request examples). Assumptions: JSON bodies `{email_address, password}`; register -> 201 `{token}`;
  duplicate -> 422 `{errors: [...]}`; login -> 200 `{token}`; bad login -> 401 `{error}`; `Authorization: Bearer <token>`;
  `GET /api/events` used as the protected endpoint -> 200 / 401.
- Tests only. Expected red: no `User` model/table, routes, or controllers yet.

### Prompt 12 (User)
Update so the user/auth specs pass: User email presence + uniqueness + password handling; `app/controllers/api/auth_controller.rb` and routes
for register (returns token), duplicate-email rejection, and login (returns token); token generation/verification in
`app/services/json_web_token.rb` and authentication checks in `app/controllers/concerns/authenticatable.rb`; make the token tests pass
and let protected endpoints use this mechanism.

### Response 12 (Claude)
- Gemfile: enabled `bcrypt`, added `jwt`; ran `bundle install` (Gemfile.lock updated).
- `app/models/user.rb`: `has_secure_password`, normalised email, presence + uniqueness validation.
- `app/services/json_web_token.rb` (HS256, 24h expiry, `DecodeError`), `app/controllers/concerns/authenticatable.rb`
  (Bearer token, `authenticate_user!`, `current_user`), `app/controllers/application_controller.rb` (recreated; includes Authenticatable, so all
  controllers are protected by default), `app/controllers/api/auth_controller.rb` (register/login, skips auth), `app/controllers/api/events_controller.rb` (protected `index`).
- Routes: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/events`.
- Migration `db/migrate/20261212000300_create_users.rb` (unique index on email_address). Not run.
- Removed empty stub files that broke Zeitwerk: `concerns/api/auth_controller.rb`, `concerns/api/event_controller.rb`, `models/services/json_web_token.rb`.
- Verified `zeitwerk:check` (only the stub error, now removed) and routes; specs not run (need the db migrated).

### Prompt 13 (User)
Fix the JWT encoding argument error: `JsonWebToken.encode` takes a positional `payload` hash and optional `expires_in:` keyword. Update
`token_for` in `auth_controller.rb` to pass the payload as an explicit hash. Don't change the service signature, tests, install
dependencies or run db commands.

### Response 13 (Claude)
- `token_for` now calls `JsonWebToken.encode({ user_id: user.id })`. In Ruby 3 a braceless `user_id: ...` is treated as keyword arguments,
  which `encode(payload, expires_in:)` rejects (unknown keyword, missing positional payload). Braces make it a positional hash.

### Prompt 14 (User)
In `spec/api/events_spec.rb`, add request tests that an admin can create, update and delete an event, and a regular user cannot perform
these admin actions. Only write the tests; do not change application code or run db commands.

### Response 14 (Claude)
- Wrote `backend/spec/api/events_spec.rb` (6 examples): admin create (201), update (200), delete (204); regular user gets 403 and the
  event is unchanged / not created / not deleted for each.
- Assumptions: `users.role` string attribute with `'admin'`/`'user'`; tokens built with `JsonWebToken.encode({ user_id: })`; flat JSON params.
- Tests only. Expected red: no `role` column, no create/update/destroy routes or authorization yet.

### Prompt 15 (User)
In `spec/api/events_spec.rb`, add request tests that authenticated users can view upcoming events and search events by name.
Only write the tests; do not change application code or run db commands.

### Response 15 (Claude)
- Added a `GET /api/events (viewing and searching)` block (4 examples): `?upcoming=true` returns only future events; `?name=conference`
  matches case-insensitively/partially; no match returns `[]`; no token returns 401.
- Assumptions: filters are query params `upcoming` and `name` on `GET /api/events`; response is a JSON array with `event_code`.
- Tests only. Expected red: `index` currently returns all events and ignores the params.

### Prompt 16 (User)
Implement the event API functionality required by the tests: create, update, delete, list upcoming events, search by name; only admins
may create/update/delete. Minimum changes, don't modify tests or run db commands.

### Response 16 (Claude)
- `Api::EventsController`: `index` (supports `?upcoming=true` and `?name=`), `create` (201 / 422), `update` (200 / 422), `destroy` (204);
  `require_admin!` returns 403 for non-admins on create/update/destroy.
- `Event`: scopes `upcoming` and `search_by_name` (case-insensitive partial match via `ILIKE`, input escaped).
- `User#admin?`; migration `20261212000400_add_role_to_users.rb` (`role` string, default `"user"`). Not run.
- Routes: `events` now `index create update destroy`.

### Prompt 17 (User)
Repeated the Prompt 16 implementation request (create/update/delete/upcoming/search, admin only). No changes were needed; already implemented.

### Prompt 18 (User)
In `spec/api/bookings_spec.rb`, add a request test that a logged-in user can book tickets for an upcoming event, with the booking saved at the
correct total price and available seats decreasing. Only write the test; no app code or db commands.

### Response 18 (Claude)
- Wrote `backend/spec/api/bookings_spec.rb` (1 example): `POST /api/bookings` with `event_id` and `quantity: 3` on a 25.50 ticket, 10 seats event ->
  201, one `Booking` (user, event, quantity 3, total_price 76.50), response `total_price` 76.50, event seats 7.
- Assumptions: `Booking` model with `user`, `event`, `quantity`, `total_price`; flat JSON params. Expected red: no model, table, route or controller.

### Prompt 19 (User)
Pasted `bundle exec rspec` output: 29 examples, 1 failure (`uninitialized constant Booking` in bookings_spec), plus a Rack deprecation warning for `:unprocessable_entity`.
Asked for help to fix it.

### Response 19 (Claude)
- Failure was the expected red step: no Booking model. Added `Booking` model (belongs_to user/event, quantity > 0, total_price = ticket_price * quantity),
  migration `20261212000500_create_bookings.rb` (not run), `Api::BookingsController#create` (locks the event, rejects past events or too many seats with 422,
  saves the booking and decrements `available_seats` in one transaction), route `POST /api/bookings`, and `User has_many :bookings`.
- The warning comes from the spec's `have_http_status(:unprocessable_entity)`; harmless; the new controller uses `:unprocessable_content`.

### Prompt 20 (User)
Repeated the Prompt 18 booking test request; the test already existed, no change.

### Prompt 21 (User)
In `spec/api/bookings_spec.rb`, add a request test that a user cannot book more tickets than the event has available: request rejected and available
seats unchanged. Only write the test.

### Response 21 (Claude)
- Added an example to `backend/spec/api/bookings_spec.rb`: booking `quantity: 11` of a 10-seat event -> no `Booking` created, 422 (`:unprocessable_content`)
  with an `errors` body, `available_seats` still 10.
- Test only. The existing controller already rejects this case, so it is expected to pass once the migrations are applied.

### Prompt 22 (User)
Repeated the booking implementation request; already implemented, no change.

### Prompt 23 (User)
In `spec/api/bookings_spec.rb`, add a request test that a user can cancel their own booking before the event starts: booking marked cancelled, tickets
returned to available seats; another user cannot cancel it. Only write the test.

### Response 23 (Claude)
- Added `PATCH /api/bookings/:id/cancel` block (2 examples): owner cancels -> 200, `status` 'cancelled' (record and response), event seats back to 10;
  another user -> 403, booking not cancelled, seats still 7.
- Assumptions: `bookings.status` string attribute with value `'cancelled'`; route `PATCH /api/bookings/:id/cancel`; 403 for non-owners.
- Tests only. Expected red: no `status` column, no cancel route or action.

### Prompt 24 (User)
In `spec/api/events_spec.rb`, add a request test that an admin can add seats to an event and a regular user cannot; check the available seat count
increases correctly for the admin. Only write the test.

### Response 24 (Claude)
- Added a `PATCH /api/events/:id/add_seats` block (2 examples): admin adds 20 seats to a 50-seat event -> 200, `available_seats` 70 in response and record;
  regular user -> 403, seats still 50.
- Assumptions: route `PATCH /api/events/:id/add_seats` with `seats` param. Tests only; expected red: route and action don't exist.

### Prompt 25 (User)
Implement booking cancellation and event seat management required by the tests (own eligible bookings only, restore seats; only admins add seats).
Minimum changes; no test edits or db commands.

### Response 25 (Claude)
- `PATCH /api/bookings/:id/cancel` -> `BookingsController#cancel`: 403 for non-owners; 422 if already cancelled or the event has started; otherwise sets
  `status` to `cancelled` and returns the seats to the event (event row locked, in a transaction).
- `PATCH /api/events/:id/add_seats` -> `EventsController#add_seats`: admin-only via the existing `require_admin!`; positive `seats` param increments
  `available_seats`, otherwise 422.
- Migration `20261212000600_add_status_to_bookings.rb` (`status`, default `confirmed`). Not run.

### Prompt 26 (User)
Work on the Event API using existing model, controller, routes and tests (don't recreate). Admins create/update/delete; authenticated users view upcoming
events (default); search by name, venue, category, date range and price range; filters combinable; endpoints POST/GET /api/events, GET /api/events/search,
PUT /api/events/:id, DELETE /api/events/:id. Explain changed files at the end.

### Response 26 (Claude)
- `Event`: added scopes `search_by_venue`, `search_by_category`, `starting_from`, `starting_until`, `priced_at_least`, `priced_at_most`.
- `EventsController`: `index` now returns upcoming events by default (still accepts the filters); new `search` action; shared `filter_events` combines
  name/venue/category/start_date/end_date/min_price/max_price, ordered by date; search covers all events when a date range is given, else upcoming only;
  invalid dates -> 422; `require_admin!` excludes `search`.
- Routes: `GET /api/events/search` added. Create/update/destroy already existed; `resources` already serves PUT and PATCH for update.
- Specs: added 4 examples for `GET /api/events/search` to `spec/api/events_spec.rb`.

### Prompt 27 (User)
Implement the Booking API requirements: `POST /api/events/:id/book` with `{ "tickets": n }` (integer >= 1, upcoming event, enough seats, invalid bookings don't change
seats, keep transaction/locking); `GET /api/bookings/me`; cancellation as `POST /api/bookings/:id/cancel` (owner only, reject if started/already cancelled, restore seats once);
`POST /api/events/:id/add-seats` (admin only); update routes and specs; preserve auth and admin authorization.

### Response 27 (Claude)
- Routes: `POST /api/events/:id/book` (-> `bookings#create`), `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`, `POST /api/events/:id/add-seats`. Old
  `POST /api/bookings`, `PATCH .../cancel` and `PATCH .../add_seats` removed.
- `BookingsController`: `create` takes the event from `params[:id]` and `tickets` (strict integer >= 1 check before locking); `me` lists only `current_user.bookings`;
  `cancel` now also locks the booking row so seats are restored exactly once.
- Specs updated to the new endpoints; added examples for invalid tickets (0, -2, 1.5, 'abc', nil), started event, auth required, `/bookings/me` isolation,
  double cancel and cancel-after-start.
- Verified `zeitwerk:check` and `rails routes`; specs not run.

### Prompt 28 (User)
Find and fix missing issues and tests: (1) `spec/models/booking_spec.rb` for quantity validation and total price; (2) booking keeps original total price if the event's ticket
price changes; (3) request specs for invalid seat additions (non-numeric, decimals, zero, negative) with seats unchanged; (4) registration spec that users can't self-assign admin.
Don't rewrite/duplicate specs or modify application implementation.

### Response 28 (Claude)
- Added `backend/spec/models/booking_spec.rb` (quantity: nil/0/negative/1.5 invalid, positive valid; total = price x quantity; price retained after ticket price change + later save).
- Added `POST /api/events/:id/add-seats (invalid values)` examples to `events_spec.rb` (`'abc'`, `2.5`, `'2.5'`, `0`, `-5` -> 422, seats unchanged).
- Added registration example to `auth_spec.rb` (role param ignored, user stays `user`).
- Tests only. Likely red, exposing real bugs (not fixed, per instructions): `Booking#calculate_total_price` recalculates on every save, and `add_seats` uses `to_i` so decimals like 2.5 are accepted as 2.

### Prompt 29 (User)
Make the failing specs pass with minimal changes: (1) booking total price calculated only on create; (2) strict `add_seats` validation (positive whole number, integer or integer
string; reject "abc", 2.5, "2.5", 0, negatives with 422; never change seats on invalid input), keeping admin authorization.

### Response 29 (Claude)
- `Booking`: `before_validation :calculate_total_price, on: :create`.
- `EventsController#add_seats`: accepts an Integer > 0 or a string matching `/\A[1-9]\d*\z/`; anything else -> 422 `{errors: [...]}` with no seat change.

### Prompt 30 (User)
Database connection error pasted (`ConnectionNotEstablished` on db:migrate). Diagnosis: Postgres is running; the password in `backend/.env` is rejected (`password authentication failed`
in the server log). Nothing changed; user must align `.env` and the role password.

### Prompt 31 (User)
Bug: an admin deleting an event that has bookings crashes (FK). Write a failing test first and commit it, then fix with a clear 422 and commit, co-author line on each commit.

### Response 31 (Claude)
- Commit 09e3186: test `DELETE /api/events/:id (event with bookings)` expects 422 with "Event cannot be deleted because it has bookings", event and booking kept.
- Fix commit: `Event has_many :bookings, dependent: :restrict_with_error`; `EventsController#destroy` returns 204 on success, otherwise 422 with that message.
- Commits were staged from the committed base so they contain only these changes; other earlier work stays uncommitted in the working tree.

### Prompt 32 (User)
Add a unique index on `event_code` via migration, plus tests that creating/updating an event with an existing code returns a clear 422 (PUT for update); follow TDD.

### Response 32 (Claude)
- Tests first: model spec (`database constraints`: duplicate `event_code` saved with `validate: false` raises `RecordNotUnique`); request specs (`duplicate event codes`): POST and PUT with an existing code -> 422 "Event code has already been taken", PUT leaves the code unchanged; a `RecordNotUnique` race returns the same 422.
- Then: migration `20261212000700_add_unique_index_to_events_event_code.rb` (not run) and `rescue_from ActiveRecord::RecordNotUnique` in `EventsController`.
- The POST/PUT duplicate tests already pass via the model validation; only the DB-level and race tests are red before the migration/rescue.

### Prompt 33 (User)
(Pasted git add/commit of backend/spec, interrupted before running; not executed by me.) Before starting the frontend: (1) CORS via rack-cors for localhost:5173 with
`FRONTEND_ORIGIN`; (2) login/register return user id, email, role + token, and `GET /api/auth/me`; (3) bookings include event name/venue/date/price, `cancellable`, newest first;
(4) test env uses its own `event_booking_test` database; (5) seeds: admin, normal user, ~8 upcoming events across concert/conference/sports/theatre, one past, one sold out, idempotent.
Tests first for each change; keep existing paths and parameter names; report seeded logins.

### Response 33 (Claude)
- Tests first: `spec/api/cors_spec.rb`, `spec/db/database_config_spec.rb`, `spec/db/seeds_spec.rb`; new examples in `auth_spec.rb`, `bookings_spec.rb`, `booking_spec.rb`.
- CORS: `rack-cors` gem enabled (bundle installed); `config/initializers/cors.rb` reads `FRONTEND_ORIGIN` (default `http://localhost:5173`, comma-separated allowed).
- Auth: login/register respond `{ token, user: { id, email_address, role } }`; `GET /api/auth/me` returns `{ user: {...} }` (token required).
- Bookings: `Booking#cancellable?` (confirmed and event not started); `as_json` adds `event {id,name,venue,event_date_time,ticket_price}` and `cancellable`; `/api/bookings/me` newest first with `includes(:event)`.
- `config/database.yml`: test database is now `event_booking_test`.
- `db/seeds.rb`: idempotent (`find_or_create_by!`); admin@example.com / Admin@123, user@example.com / User@123; 8 bookable upcoming events (Concert x2, Conference x2, Sports x2, Theatre x2), 1 sold-out upcoming, 1 past.
- Checked `zeitwerk:check`, routes and middleware. Specs, migrations, db creation and seeding not run.

### Prompt 34 (User)
Allow the tests to pass; make the db/specs updates in the model.

### Response 34 (Claude)
- `bundle exec rspec` failed to load: `event_booking_test` did not exist (Postgres log: `database "event_booking_test" does not exist`); the password issue was already fixed.
- Ran `RAILS_ENV=test bin/rails db:create db:schema:load` (new test database only; `db/schema.rb` was already current).
- Result: 86 examples, 0 failures. No application or spec changes were needed.
