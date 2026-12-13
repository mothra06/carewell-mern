# Carewell: AI Clinic Care (Phase 0)

A smart clinic appointment and patient-records system built with the MERN stack (MongoDB, Express, React, Node).

- **Patients** sign up, see free slots for a doctor and date, book, and cancel.
- **Doctors** see their queue, then confirm, complete with visit notes, or mark no-show.
- **Admins** create and delete staff accounts, see every appointment, and delete records.
- **Double-booking is blocked by MongoDB itself.** A unique partial index on (doctor, date, slot) does this.

## Run it locally

You need **Node 18+** and **MongoDB**. Use either option:

- **Local:** install MongoDB Community Server. On Windows, tick "Install Compass" during setup. Keep the default `MONGO_URI`.
- **Atlas (cloud):** create a free M0 cluster. Under Database Access, add a user. Under Network Access, add your IP. Copy the connection string into `server/.env` as `MONGO_URI=mongodb+srv://USER:PASS@cluster.xxxx.mongodb.net/carewell`.

```bash
# Terminal 1: API
cd server
npm install
npm run seed      # creates the demo accounts below
npm run dev       # http://localhost:5000

# Terminal 2: React app
cd client
npm install
npm run dev       # http://localhost:5173
```

## Demo accounts (created by `npm run seed`)

| Role    | Email                 | Password   |
|---------|-----------------------|------------|
| Admin   | admin@carewell.com    | admin123   |
| Doctor  | ananya@carewell.com   | doctor123  |
| Doctor  | vikram@carewell.com   | doctor123  |
| Doctor  | temp@carewell.com     | doctor123  |
| Patient | rahul@carewell.com    | patient123 |
| Patient | priya@carewell.com    | patient123 |

The `temp@carewell.com` doctor is there so you can demo deleting a user.

## API (all routes start with /api)

| Method | Route | Who | What |
|--------|-------|-----|------|
| POST | /auth/register | public | Sign up (always creates a patient) |
| POST | /auth/login | public | Returns a JWT and the user |
| GET | /auth/me | logged in | Current user |
| GET | /users/doctors | logged in | List of doctors |
| GET | /users | admin | All users |
| POST | /users/staff | admin | Create a doctor or admin |
| DELETE | /users/:id | admin | Delete a user and their appointments |
| GET | /appointments/slots?doctor=&date= | logged in | Free slots |
| POST | /appointments | patient | Book (409 if the slot was just taken) |
| GET | /appointments | logged in | Scoped by role |
| PATCH | /appointments/:id/status | role-checked | Confirm, complete, cancel, no-show |
| DELETE | /appointments/:id | admin | Delete a record |

Every error response has the shape `{ "message": "...", "code": "..." }`.

## Structure

```
server/
  server.js              Express app, middleware, route mounting
  config/db.js           mongoose.connect(MONGO_URI)
  models/                User, Appointment (unique index lives here)
  middleware/auth.js     protect (JWT) + allow(...roles)
  middleware/error.js    404 + central error handler
  routes/ controllers/   auth, users, appointments
  seed.js                demo data
client/src/
  main.jsx               BrowserRouter + AuthProvider
  App.jsx                routes per role
  api.js                 fetch wrapper (adds the Bearer token)
  auth/                  AuthContext (useAuth hook), ProtectedRoute
  components/            Navbar, AppointmentCard, SlotPicker, StatusBadge
  pages/                 Login, Register, Patient/Doctor/Admin dashboards
```

## Roadmap

Phase 1 adds per-doctor schedules and rescheduling. Phase 2 adds reminders and a waitlist with BullMQ. Phase 3 adds AI visit summaries and a symptom pre-check. Phase 4 adds the health timeline, consent controls and audit logs.
