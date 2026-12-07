# MetroPark — Central Civic Garage

Live parking slot map, LPR digital gate pass booking, registered vehicle whitelist, and real-time occupancy & gate console backed by Express, Drizzle ORM, Cloud SQL (PostgreSQL), and Firebase Authentication.

**[Open Live Project](https://ais-pre-dfrhqnn6mr7v4nsanvhj4q-855925284008.asia-southeast1.run.app)**

---

## Features

- **Live Slot Map & Booking (`B1`, `P1`, `P2`)**: Interactive North/South wing floorplans with live bay availability, capability filters (`EV Fast Charge`, `ADA Accessible`, `Fleet / Oversize`), bay search, dynamic demand tariff pricing (`0.90x`–`1.15x`), saved vehicle quick-picker, and instant QR gate pass issuance.
- **Active Passes & Reservations**: Real-time countdown timers synced to server expiration timestamps, 1-click `+1 hr` extensions, Gate A LPR verification, bay release, and CSV export for completed sessions.
- **Vehicles & LPR Whitelist**: Register driver or fleet license plates, configure EV connector standards, toggle automated LPR barrier access, and launch 1-click bay bookings.
- **Occupancy & Gate Console**: Facility-wide occupancy KPIs, level capacity breakdown, hourly utilization profile, filterable live LPR camera feed, entry/exit gate simulation, and multi-level attendant/fleet bay hold overrides.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **Backend**: Express (`server.ts`), Zod validation, Firebase Admin ID token verification
- **Database**: Cloud SQL (PostgreSQL) with Drizzle ORM (`src/db/schema.ts`)
- **Authentication**: Firebase Authentication (Google Sign-In)

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env` and filling in your Cloud SQL and runtime values.

3. Push the Drizzle schema to PostgreSQL:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts
   ```

4. Start the development server (Express API + Vite on port `3000`):
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   npm start
   ```
