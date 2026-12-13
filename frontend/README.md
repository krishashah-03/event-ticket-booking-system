# EventHub frontend

React 19 + Vite + Tailwind CSS client for the Event Booking System API (the Rails app in `../backend`).

## Scripts

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest (watch mode); use `npx vitest run` for a single run
npm run lint    # oxlint
npm run build
```

The API address comes from `VITE_API_URL` and defaults to `http://localhost:3000`.

## Structure

- `src/api`: axios client and one module per resource
- `src/components`: shared UI (`Modal`, `Badge`, `FormField`, ...) plus `events/`, `bookings/` and `admin/` pieces
- `src/pages`: one component per route
- `src/utils/styles.js`: shared button and input classes
