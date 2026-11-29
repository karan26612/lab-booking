# Lab Slot Booking System

A full-stack web application where users can view laboratory availability and book time slots, and administrators can manage slots and bookings.

**Live application:** https://lab-booking-jet.vercel.app
**Source code:** https://github.com/karan26612/lab-booking

## Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@lab.com | Admin@123 |
| User | Register a new account on the login page | |

## Features

**Users**
- Register and log in (email and password)
- Browse lab slots by date, with Available, Booked, Yours and Closed status
- Book a slot with an optional purpose
- My Bookings dashboard with Upcoming, Completed and Total counts
- Reschedule a booking to another free slot, edit its purpose, or cancel it

**Administrators**
- Dashboard with slot and booking statistics
- Create, edit and delete lab slots
- Overlapping slots in the same lab are rejected
- View and cancel any booking, with a warning when deleting a booked slot

## Double-booking prevention

`Booking.slotId` has a `@unique` constraint, so the **database itself** rejects a second booking of the same slot, even if two users click at the same instant. The API catches the unique-violation error (Prisma code `P2002`) and returns "Slot already booked" (HTTP 409). Slots that have already started cannot be booked.

## Security

- Passwords hashed with bcrypt
- Sessions stored as JWTs in httpOnly cookies
- Role checks on the server for every admin route (not only hidden in the UI)
- Input validation and email normalisation on the API

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Backend | Next.js API routes (REST) |
| Database | PostgreSQL on Neon, accessed with Prisma ORM |
| Hosting | Vercel |

## API endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out |
| GET | /api/slots | List slots for a date range |
| POST | /api/slots | Create slot (admin) |
| PATCH | /api/slots/[id] | Edit slot (admin) |
| DELETE | /api/slots/[id] | Delete slot (admin) |
| GET | /api/bookings | Own bookings (admin: all) |
| POST | /api/bookings | Book a slot |
| PATCH | /api/bookings/[id] | Reschedule or edit purpose |
| DELETE | /api/bookings/[id] | Cancel booking |
| GET | /api/health | Health check |

## Run locally

1. `git clone https://github.com/karan26612/lab-booking.git` and `cd lab-booking`
2. `npm install`
3. Create a `.env` file:
   ```
   DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
   JWT_SECRET="a-long-random-string"
   ```
4. `npx prisma db push` then `npx prisma db seed`
5. `npm run dev` and open http://localhost:3000

## Known limitations and future improvements

- The overlap check on slots runs in application code. A PostgreSQL exclusion constraint would enforce it at database level.
- No email notifications or automated tests yet.
- The free database tier may take a few seconds to wake after a long idle period.