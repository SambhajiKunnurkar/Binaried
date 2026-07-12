# PulseCRM

A lightweight lead-tracking app built for the Binaried AI Full Stack Developer Intern assignment.
Instead of a generic to-do list, I built something closer to what a founder's office would
actually use day to day: a simple CRM to log leads/prospects, track their status through a
pipeline (New → Contacted → Qualified → Won/Lost), and see total pipeline value at a glance.

**Stack:** Angular 17 (frontend) · Node.js + Express (backend) · MongoDB + Mongoose · JWT auth

---

## Features

- Email/password authentication (register + login) with JWT, passwords hashed with bcrypt
- Protected routes — leads are scoped per logged-in user (one user can't see another's leads)
- Full CRUD on leads: create, read, update, delete
- Search by name/company and filter by status
- Dashboard summary: total leads, pipeline value, deals won
- Responsive UI (mobile, tablet, desktop) with a slide-over panel for add/edit
- Clean separation: `backend/` (API) and `frontend/` (Angular app)

---

## Project structure

```
pulsecrm/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js    # JWT verification middleware
│   ├── models/                # User, Lead (Mongoose schemas)
│   ├── routes/                # auth.js, leads.js
│   ├── server.js              # Express app entry point
│   └── .env.example
├── frontend/
│   └── src/app/
│       ├── auth/               # login, register, auth.service, auth.guard
│       ├── leads/               # lead-list (dashboard), lead.service
│       └── interceptors/        # attaches JWT to outgoing requests
└── README.md
```

---

## Setup instructions

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI (local Mongo or an Atlas connection string) and a JWT_SECRET
npm run dev        # starts on http://localhost:5000
```

You need a MongoDB instance running — either locally (`mongod`) or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster. Paste the connection string into
`MONGO_URI` in `.env`.

### 2. Frontend

```bash
cd frontend
npm install
npm start           # starts on http://localhost:4200
```

The frontend expects the API at `http://localhost:5000/api` (set in
`src/environments/environment.ts`) — update it if your backend runs elsewhere.

### 3. Try it

1. Open `http://localhost:4200`, you'll be redirected to `/login`.
2. Click "Create an account" and register.
3. You'll land on the dashboard — add a lead, edit it, filter by status, delete it.

---

## AI tools used

- **Claude** — used to scaffold the initial project structure (Express routes, Mongoose
  schemas, Angular module/routing wiring, and the base CSS design tokens), and as a pair-programmer
  for working through the JWT auth flow and the Angular reactive forms setup.

## Where AI helped

- Generating repetitive boilerplate quickly: the CRUD route handlers, the Angular service classes,
  and the form validation wiring.
- Suggesting the auth interceptor pattern (attach JWT to every request, auto-logout on 401)
  instead of manually checking tokens in every component.
- First-pass CSS design tokens and the responsive breakpoints for the dashboard.

## What I implemented / decided myself

- The overall product decision: a lead tracker rather than a to-do app, and the fields/status
  pipeline that made sense for it (New/Contacted/Qualified/Won/Lost).
- Reviewed and adjusted the generated auth flow to make sure leads are scoped by `owner` so
  users can't see each other's data — this wasn't automatic and needed an explicit query filter
  on every route.
- Went through the generated code line by line to understand it (rather than pasting and
  moving on), since I needed to be able to explain and defend it.

*(Fill in this section with your own specifics before submitting — mention any part of the
generated code you changed, removed, or didn't understand and had to look up.)*

## Challenges faced

- Making sure JWT expiry and 401 responses were handled gracefully on the frontend (auto-redirect
  to login) instead of silently failing.
- Scoping data per-user correctly on every CRUD route, not just on the list endpoint.

*(Add anything you personally ran into while running/testing this — e.g. Atlas connection
issues, CORS, environment variable mistakes.)*

## If I had more time, I'd improve

- Add pagination and sorting on the leads table for larger datasets.
- Add a "notes timeline" per lead instead of a single notes field, so activity history is visible.
- Add automated tests (Jest for the API, Angular testing utilities for components).
- Add refresh tokens instead of a single long-lived JWT.
- Add role-based access if this were ever used by a team, not just a single user.

---

## Deploying for a live demo

**Database — MongoDB Atlas:** create a free M0 cluster, allow access from `0.0.0.0/0`, and
copy the connection string into `MONGO_URI`.

**Backend — Render (or any Node host):**
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Env vars: `MONGO_URI`, `JWT_SECRET`
- Note: Render's free tier sleeps after 15 minutes of inactivity; the first request after
  that can take 30-60 seconds to wake up. Worth mentioning to whoever reviews the live demo.

**Frontend — Netlify (or Vercel):**
- Base directory: `frontend`
- Build command: `npm run build -- --configuration production`
- Publish directory: `frontend/dist/pulsecrm`
- Before building, edit `src/environments/environment.prod.ts` and set `apiUrl` to your
  deployed backend URL (e.g. `https://your-app.onrender.com/api`)
- `src/_redirects` is already included so Angular's client-side routing works on refresh/deep links

---

## Notes

Passwords are hashed with bcrypt before storage; JWTs are used for stateless auth. This is a
learning/assignment project, not hardened for production (e.g. no rate limiting, no refresh
token rotation, minimal input sanitization beyond Mongoose schema validation).
