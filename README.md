# Lab Slot Booking System

A full-stack web application to view laboratory availability and book time slots.

**Live URL:** https://lab-booking-jet.vercel.app

## Demo credentials
| Role  | Email          | Password  |
|-------|----------------|-----------|
| Admin | admin@lab.com  | Admin@123 |
| User  | Register a new account on the login page |

## Features
- Email/password authentication with user and admin roles
- Browse lab slots by date and book with an optional purpose
- Double-booking prevention
- "My Bookings" dashboard: cancel or reschedule bookings
- Admin panel: create and delete slots, view and cancel all bookings
- Responsive UI

## Tech stack
- Next.js (App Router) and React, TypeScript, Tailwind CSS
- Next.js API routes (REST)
- PostgreSQL (Neon) with Prisma ORM
- JWT sessions in httpOnly cookies, bcrypt password hashing
- Deployed on Vercel

## How double booking is prevented
`Booking.slotId` has a `@unique` constraint, so the database itself rejects a
second booking of the same slot, even if two users click at the same instant.
The API catches the unique-violation error (Prisma code `P2002`) and returns
"Slot already booked" (HTTP 409). Admin-only routes also check the role on the server.

## API endpoints
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /login, /logout | Authentication |
| GET | /api/slots | List slots (date range) |
| POST | /api/slots | Create slot (admin) |
| DELETE | /api/slots/[id] | Delete slot (admin) |
| GET | /api/bookings | My bookings (admin: all) |
| POST | /api/bookings | Book a slot |
| PATCH | /api/bookings/[id] | Reschedule or edit purpose |
| DELETE | /api/bookings/[id] | Cancel booking |

## Run locally
1. `git clone https://github.com/karan26612/lab-booking.git`, then `cd lab-booking`
2. `npm install`
3. Create `.env` with `DATABASE_URL` (PostgreSQL) and `JWT_SECRET`
4. `npx prisma db push` then `npx prisma db seed`
5. `npm run dev` and open http://localhost:3000