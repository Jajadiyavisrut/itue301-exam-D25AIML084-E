# MediSlot — Clinic Appointment Booking System

## Overview

MediSlot lets patients register, sign in, select a doctor, book an in-person or video visit, and manage appointments saved to MongoDB. Role-specific dashboards give patients their appointment history, doctors their assigned visits, and administrators the clinic's operational totals and records.

## Features

- Separate sign-in, patient signup, forgot-password, and reset-password pages with field-level validation and password visibility controls.
- HTTP-only browser sessions restore on refresh. The app returns to sign-in on an authenticated HTTP 401.
- Doctor selection, visit details, a live fee estimate, and server-confirmed booking details. Appointment cards support combined filters and parent-handled cancellation.
- Lazy-loaded doctor and admin workspaces. Doctors manage their own availability and appointment statuses. Admins can add doctors and change availability.
- Registration, sign-in, doctor data, appointment booking, and cancellation use the live MongoDB-backed API.
- Password recovery requires a token delivery service and remains unavailable.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | JavaScript, React 19, React Router DOM 7, Vite 8, plain CSS, native Fetch API |
| Backend and database | Node.js 24, Express 5, Mongoose 9, MongoDB Community or Atlas |
| Authentication | React Context, HTTP-only cookie sessions, Bearer JWTs with one-hour expiry, and bcrypt password hashing |
| Caching and events | Node-cache and Node.js EventEmitter planned for Task 5. |

## System Architecture

```mermaid
flowchart LR
    Browser["React frontend"] -->|"JSON and HTTP-only session cookie"| API["Express origin checks and role guards"]
    Client["Exam API client"] -->|"Bearer JWT"| API
    API -->|"Mongoose models"| DB[("MongoDB · User, Doctor, Appointment")]
```

Express starts listening after the MongoDB ping and model indexes are ready. Caching and event processing are pending Task 5.

## Project Structure

```text
itue301-exam-D25AIML084-E/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── validation.js
│   │   └── App.jsx
│   └── .env.example
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── .env.example
│   ├── seed.js
│   └── server.js
├── start.py
├── output/playwright/
├── skills/
└── AGENTS.md
```

## Prerequisites

- Windows with PowerShell, Node.js 24 and npm 11 (verified with Node.js 24.12.0 and npm 11.6.2).
- Python 3 for the one-command Windows launcher.
- MongoDB Community Server (verified with 8.3.7) or access to a MongoDB Atlas cluster.
- A Chromium browser for frontend and network verification.

## Installation and Setup

From the repository root, install dependencies from the lockfiles and create local environment files if needed.

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix backend ci
if (!(Test-Path 'frontend/.env')) {
    Copy-Item -LiteralPath 'frontend/.env.example' -Destination 'frontend/.env'
}
if (!(Test-Path 'backend/.env')) {
    $localJwtSecret = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
    (Get-Content -LiteralPath 'backend/.env.example') -replace '^JWT_SECRET=.*$', "JWT_SECRET=$localJwtSecret" |
        Set-Content -LiteralPath 'backend/.env' -Encoding Ascii
}
```

For a local connection, ensure the MongoDB service is running. For Atlas, use your cluster's connection string with the `medislot` database in `backend/.env` and allow the application's IP address in Atlas. Keep environment files private.

Run the idempotent doctor seed from the repository root. It inserts any missing demo doctors and preserves existing records and availability.

```powershell
npm.cmd --prefix backend run seed
```

## Environment Variables

| Variable | File | Example or description |
| --- | --- | --- |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:5000/api/v1` |
| `PORT` | `backend/.env` | `5000` |
| `MONGO_URI` | `backend/.env` | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | `backend/.env` | Generate a private value locally for signing and verifying JWTs. |
| `FRONTEND_ORIGIN` | `backend/.env` | `http://localhost:5173` for local development. Set the exact HTTPS frontend origin in production. |
| `ADMIN_USERNAME` | `backend/.env` | `admin001` |
| `ADMIN_PASSWORD` | `backend/.env` | Set privately before running the administrator seed. |

## Running the Application

From the repository root, run both applications in one PowerShell terminal. Press Ctrl+C to stop the processes started by the launcher.

```powershell
python start.py
```

Alternatively, run each command in its own PowerShell terminal.

```powershell
npm.cmd --prefix backend run dev
```

```powershell
npm.cmd --prefix frontend run dev
```

Open the frontend at `http://localhost:5173`. Check the backend at `http://localhost:5000/api/v1/health`.

Use `localhost` consistently for both processes. A different frontend origin requires matching `FRONTEND_ORIGIN` and `VITE_API_URL` settings. Restart both processes after changing environment configuration.

## Role Dashboards

The cookie sessions, dedicated dashboards, and administrator tools extend the original examination workflows.

| Role | Route | Features |
| --- | --- | --- |
| Patient | `/patient/dashboard` | Personal totals and recent appointments. The existing booking and history routes are `/book` and `/my-appointments`. |
| Doctor | `/doctor` | Linked profile, availability, today's and upcoming appointments, and forward status updates. |
| Administrator | `/admin` | Clinic totals, patients and appointments, doctor creation, and availability management. |

Frontend routes and API paths are centralized in `frontend/src/config/urls.js`. The API base URL still comes from `VITE_API_URL`.

## Administrator Initialization

Set `ADMIN_PASSWORD` privately in `backend/.env` and run the seed once. The default username is `admin001`. The seed preserves an existing administrator password.

```powershell
npm.cmd --prefix backend run seed:admin
```

Sign in using the administrator username. Patient and doctor users sign in with email. Public registration always creates patients. Provision doctors through a controlled database operation by linking a doctor-role User's `doctorId` to its Doctor document ID. Each doctor profile may be linked to one account. Existing seed profiles retain their data.

## API Reference

| Method | Endpoint | Access | Description | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/v1/health` | Public | Report MongoDB connection status | Live |
| POST | `/api/v1/auth/register` | Public | Create a patient account | Live |
| POST | `/api/v1/auth/login` | Public | Return user, role, and access token | Live |
| GET | `/api/v1/doctors` | Public | List doctor names, specializations, fees, and availability | Live |
| PATCH | `/api/v1/doctors/:id` | Doctor | Set doctor availability | Live |
| POST | `/api/v1/appointments` | Patient | Book a visit and return the appointment number and confirmed fee | Live |
| GET | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments | Live |
| PATCH | `/api/v1/appointments/:id/cancel` | Appointment owner | Cancel a booked appointment by MongoDB ID | Live |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Advance an appointment to its next allowed status | Live |
| GET | `/api/v1/auth/me` | Authenticated | Restore safe user information | Live |
| POST | `/api/v1/auth/logout` | Session client | Clear the session cookie | Live |
| GET | `/api/v1/doctor/profile`, `/api/v1/doctor/appointments` | Doctor | Get the linked profile and assigned visits | Live |
| GET | `/api/v1/admin/dashboard`, `/api/v1/admin/users`, `/api/v1/admin/doctors`, `/api/v1/admin/appointments` | Admin | Read totals, patients, doctors, and appointments | Live |
| POST | `/api/v1/admin/doctors` | Admin | Create a doctor profile | Live |
| PATCH | `/api/v1/admin/doctors/:id` | Admin | Update doctor availability | Live |

Booking dates use `YYYY-MM-DD` and India clinic calendar days. The server stores dates at midnight UTC and calculates the fee. Doctor write routes enforce ownership through `User.doctorId`. Administrator availability updates share the same validation and update handler.

## Authentication and Authorization

Browser login sets a one-hour `medislot_session` cookie with `HttpOnly`, `SameSite=Lax`, and path `/`. The cookie also uses `Secure` in HTTPS deployments. AuthContext stores only user details and restores the session through `GET /auth/me` before protected routes redirect. Logout clears the cookie using matching attributes. Independently issued Bearer tokens remain valid until their expiry.

Fetch uses credentialed requests. Express allows the configured frontend origin and requires that origin for cookie-authenticated writes. Non-browser clients can obtain a JWT from the login response without an Origin header and use `Authorization: Bearer <token>` for the examination API.

New passwords need at least eight characters, including an uppercase English letter, lowercase English letter, digit, and special character. The frontend checklist and backend regex enforce these rules. A separate 72-byte UTF-8 limit protects against bcrypt truncation. Existing passwords are checked as entered during sign-in.

Password recovery is pending. The reset form requires a token from a reset link, and the request form reports when the service is unavailable. The future backend must issue expiring, single-use tokens and deliver them via email.

## Middleware Pipeline

The global logger records method, path, status, and duration on response completion. CORS and JSON parsing precede the route handlers. Protected routes verify the token before enforcing the role. Booking validates input before querying MongoDB. Unknown routes and handled errors return JSON with `success: false` and `message`.

## Database Design

| Collection | Schema and indexes |
| --- | --- |
| User | Name, normalized unique email, phone, bcrypt password hash excluded by default, role, optional unique username, and optional unique Doctor reference |
| Doctor | Name, specialization, consultation fee from ₹100 to ₹5,000, and availability |
| Appointment | Patient and doctor references, unique appointment number, UTC date, permitted time slot, visit type, status, and confirmed fee |

All schemas use timestamps. A partial unique index on doctor, date, and time slot prevents double bookings while allowing rebooking after cancellation. The patient/date index supports appointment history.

## Performance Optimization

The controlled comparison used the same Task 2 UI and API code. The change between builds was the Doctor Panel import and its Suspense boundary. Sizes are as reported by Vite.

| Build configuration | Main JS size | Gzip size |
| --- | ---: | ---: |
| Before lazy loading (`index-CjJ0LVsQ.js`) | 281.25 kB | 88.17 kB |
| After lazy loading (`index-BirvAFF0.js`) | 282.87 kB | 88.86 kB |

Doctor Panel chunk `DoctorPanel-DbgIiHWa.js` measured **0.38 kB raw** and **0.25 kB gzip**. The main bundle grew by **1.62 kB raw** and **0.69 kB gzip**. Code splitting deferred this small screen, with an increase in main-bundle size in this build.

Chromium production-preview verification used the DevTools Protocol with cache disabled and simulated 3G at 50 KiB/s and 1,200 ms latency. The public route made zero Doctor Panel chunk requests. After sign-in with an intercepted doctor response, the fallback appeared and Chromium requested the chunk once.

The historical Task 1 baseline was `index-vJ7-a9kV.js`, **265.76 kB raw** and **84.10 kB gzip**. It predates the Task 2 UI and API changes.

## Caching Performance

| Trial | Cache result | Response time |
| --- | --- | --- |
| 1 | MISS | Pending Task 5 |
| 2 | MISS | Pending Task 5 |
| 3 | MISS | Pending Task 5 |
| 1 | HIT | Pending Task 5 |
| 2 | HIT | Pending Task 5 |
| 3 | HIT | Pending Task 5 |

## Richardson Maturity Model

**Level 2.** The API uses resource-oriented paths, HTTP methods, and meaningful response status codes.
Responses omit hypermedia controls, which are required for Level 3.

## Event-Driven Architecture

Pending Task 5. Document the event producers, listeners, and processing behavior once implemented.

## Scaling Analysis

Pending Task 5. Use measured timings and the implemented cache and event-processing behavior as inputs.

## Testing

```powershell
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run preview
```

- Production build and lint passed. The preview emitted a separate Doctor Panel chunk.
- The live API tests passed against the configured Atlas database. Checks covered all eight routes, password hashing, role enforcement, expired tokens, ownership, input validation, fee calculation, slot conflicts under concurrent requests, rebooking after cancellation, and status transitions. The test removed its disposable users, appointments, and doctor record.
- Live Chromium tests passed for patient registration and sign-in, seeded doctor data, booking and duplicate rejection, appointment filters, cancellation, invalid-token redirect, doctor sign-in, and logout. Both npm scripts started via `start.py`, which also rejected an occupied port and cleaned up the isolated run.
- Session enhancement tests against Atlas verified cookie attributes, credentialed CORS, origin rejection on cookie writes, Bearer compatibility, expired credentials, password validation, doctor ownership, and dashboard totals against database counts. The administrator seed preserved the disposable account's bcrypt hash on repeat initialization.
- Chromium verified confirmation fields, refresh and logout, the three role dashboards, doctor availability and check-in controls, admin doctor creation, live booking and cancellation, and a 390 px admin layout. Production build and lint passed. The default `python start.py` launcher served the updated frontend and backend. Disposable verification records were removed.

## Screenshots

Session enhancement screenshots use real Atlas responses with disposable accounts.

- [Patient dashboard](output/playwright/session-dashboards/01-patient-dashboard.png)
- [Doctor dashboard and assigned appointments](output/playwright/session-dashboards/02-doctor-dashboard.png)
- [Administrator statistics](output/playwright/session-dashboards/03-admin-statistics.png)

Task 3 screenshots use real API responses and disposable accounts.

- [Registration success](output/playwright/task3/01-registration-success.png) and [booking dashboard after sign-in](output/playwright/task3/02-booking-dashboard.png)
- [Confirmed booking](output/playwright/task3/03-confirmed-booking.png) and [duplicate booking](output/playwright/task3/04-duplicate-booking.png)
- [Saved appointment history](output/playwright/task3/05-appointment-history.png) and [cancellation](output/playwright/task3/06-cancellation.png)
- [Doctor workspace](output/playwright/task3/07-doctor-panel.png) and [unauthorized JSON response](output/playwright/task3/08-unauthorized-response.png)

Task 2 reference screenshots follow.

- [Sign-in](output/playwright/task2/01-login.png)
- [Patient signup](output/playwright/task2/02-signup.png)
- [Booking confirmation](output/playwright/task2/03-booking-confirmation.png) with an intercepted API response
- [Combined appointment filters](output/playwright/task2/04-appointment-filters.png) with fixture data
- [Appointments on mobile](output/playwright/task2/05-appointments-mobile.png) with fixture data
- [Doctor workspace](output/playwright/task2/06-doctor-panel.png) with an isolated doctor session

### Postman or Thunder Client evidence

Set `baseUrl` to `http://localhost:5000/api/v1`. Obtain a patient token using `POST {{baseUrl}}/auth/login` with `{"email":"{{patientEmail}}","password":"{{patientPassword}}"}`. Use the token as a secret variable and keep authentication headers out of the screenshot. Get an available `doctorId` from `GET {{baseUrl}}/doctors`.

| Evidence | Request | Authentication and body |
| --- | --- | --- |
| Booking 201 | `POST {{baseUrl}}/appointments` | Patient Bearer token, `{"doctorId":"{{doctorId}}","date":"{{futureDate}}","timeSlot":"09:30","visitType":"video"}` |
| Duplicate 409 | Repeat the booking POST | Same doctor, date and time slot |
| Unauthorized 401 | `GET {{baseUrl}}/appointments/my` | No Authorization header |
| Forbidden 403 | `PATCH {{baseUrl}}/doctors/{{doctorId}}` | Patient Bearer token, `{"isAvailable":false}` |
| Validation 400 | `POST {{baseUrl}}/appointments` | Patient Bearer token, `{"doctorId":"{{doctorId}}","date":"2099-02-30","timeSlot":"09:30","visitType":"video"}` |

For the saved-document screenshot, open `medislot` → `Appointment` in MongoDB Compass. Filter by the `appointmentNo` from the 201 response and capture only the appointment fields needed for assessment.

## References

- Separate entry points for signing in and creating an account. [NHS Login](https://www.nhs.uk/nhs-services/nhs-login/)
- Doctor specializations and visit choices. [Apollo 24/7 doctor specialties](https://www.apollo247.com/specialties)
- Effect cleanup and route-level splitting. [React useEffect](https://react.dev/reference/react/useEffect) · [React lazy](https://react.dev/reference/react/lazy)
- Client-side navigation. [React Router Link](https://reactrouter.com/api/components/Link)
- Response-status checks and cancellation with AbortController. [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- Credential handling and token-based recovery. [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- Session cookie attributes, credentialed origins, and CSRF checks. [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) · [Express CORS](https://expressjs.com/en/resources/middleware/cors/) · [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- Express error propagation, schemas, partial indexes, token verification, and hashing. [Express](https://expressjs.com/en/guide/error-handling/) · [Mongoose](https://mongoosejs.com/docs/guide.html) · [MongoDB](https://www.mongodb.com/docs/manual/core/index-partial/) · [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) · [bcrypt](https://github.com/kelektiv/node.bcrypt.js)

## Author

D25AIML084 — Batch E

ITUE301 Advanced Web Development Frameworks, CHARUSAT
