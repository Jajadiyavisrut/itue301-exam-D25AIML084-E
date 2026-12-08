# MediSlot — Clinic Appointment Booking System

## Overview

MediSlot gives patients one place to select a doctor, book an in-person or video visit, and manage their appointments. Doctors have a separate, role-restricted workspace. This milestone delivers the frontend workflows and their API contracts. The current Express backend exposes a MongoDB-backed health check.

## Features

- Separate sign-in, patient signup, forgot-password, and reset-password pages with field-level validation and password visibility controls.
- Token-aware navigation and a doctor-only route. The frontend persists the session in browser storage and clears it on an authenticated HTTP 401.
- Doctor selection, visit details, a live fee estimate, and server-confirmed booking details. Appointment cards support combined filters and parent-handled cancellation.
- Lazy loading for the doctor workspace. The appointment status-management interface is a placeholder.
- Live authentication, booking, doctor data, cancellation, and status management await the corresponding backend endpoints. Password recovery also requires an email service.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | JavaScript, React 19, React Router DOM 7, Vite 8, plain CSS, native Fetch API |
| Backend and database | Node.js 24, Express 5, Mongoose 9, MongoDB Community or Atlas |
| Authentication | React Context and Bearer request headers implemented. Server-side JWT verification and bcrypt password hashing planned. |
| Caching and events | Node-cache and Node.js EventEmitter planned for Task 5. |

## System Architecture

```mermaid
flowchart LR
    Browser["React frontend"] -->|"JSON /api/v1 requests"| API["Express REST API"]
    API -->|"Mongoose connection"| DB[("MongoDB")]
```

The health endpoint exercises the live connection. The business API routes, server-side authentication, caching, and event processing are upcoming milestones.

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
│   └── server.js
├── output/playwright/task2/
├── skills/
└── AGENTS.md
```

## Prerequisites

- Windows with PowerShell, Node.js 24 and npm 11 (verified with Node.js 24.12.0 and npm 11.6.2).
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

For a local connection, ensure the MongoDB service is running. For Atlas, set `MONGO_URI` in the local backend environment file to your own cluster's connection string and database name.

## Environment Variables

| Variable | File | Example or description |
| --- | --- | --- |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:5000/api/v1` |
| `PORT` | `backend/.env` | `5000` |
| `MONGO_URI` | `backend/.env` | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | `backend/.env` | Generate a private value locally. Required by the planned JWT backend. |

## Running the Application

Run each command in its own PowerShell terminal from the repository root.

```powershell
npm.cmd --prefix backend run dev
```

```powershell
npm.cmd --prefix frontend run dev
```

Open the frontend at `http://localhost:5173`. Check the backend at `http://localhost:5000/api/v1/health`.

## API Reference

| Method | Endpoint | Access | Description | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/v1/health` | Public | Report MongoDB connection status | Live |
| POST | `/api/v1/auth/register` | Public | Create a patient account | Frontend wired. Task 3 backend pending. |
| POST | `/api/v1/auth/login` | Public | Return user, role, and access token | Frontend wired. Task 3 backend pending. |
| GET | `/api/v1/doctors` | Signed-in user in this UI | List doctor names, specializations, fees, and availability | Frontend wired. Backend pending. |
| POST | `/api/v1/appointments` | Patient | Book a visit and return the appointment number and confirmed fee | Frontend wired. Backend pending. |
| GET | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments | Frontend wired. Backend pending. |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient owner | Cancel a booked appointment by MongoDB ID | Frontend wired. Backend pending. |
| GET | Doctor appointment list route, path pending | Doctor | List appointments assigned to the signed-in doctor | Planned |
| PATCH | Doctor appointment status route, path pending | Doctor | Update the status of an assigned appointment | Planned |

The frontend currently expects doctor availability as a boolean `isAvailable` or `available`, populated doctor names in `doctorId.name`, and booking confirmations containing `appointmentNo` and `fee`. Verify these response contracts when the backend routes are added.

## Authentication and Authorization

AuthContext stores the user, role, and token returned by the API. Protected routes require a session, and the Doctor Panel also requires the doctor role. The backend will verify JWTs independently of the UI, use bcrypt to hash passwords, assign the patient role when registering a public user, and enforce appointment ownership. Confirmation fields catch input mistakes.

Password recovery is pending. The reset form requires a token from a reset link, and the request form reports when the service is unavailable. The future backend must issue expiring, single-use tokens and deliver them via email.

## Database Design

| Planned model | Purpose |
| --- | --- |
| User | Name, unique email, phone, password hash, and role |
| Doctor | Name, specialization, consultation fee, and availability |
| Appointment | Patient and doctor references, appointment number, date, slot, visit type, status, and confirmed fee |

MongoDB connectivity is live. These application models are planned for subsequent backend tasks.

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

Pending Task 3. Assess the implemented resource paths, HTTP methods, and hypermedia controls before assigning a maturity level.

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
- The live Express health endpoint returned HTTP 200 with MongoDB connected. The six frontend business endpoints returned HTTP 404. Live authentication and appointment operations are blocked pending backend implementation.
- Chromium checks passed with intercepted responses for account validation, password visibility, request loading and errors, doctor availability, booking and conflict handling, combined filters, cancellation, and session expiry. The tested mobile layouts fit a 390 px viewport.
- The doctor role, Suspense fallback, and chunk request were verified in an isolated session. The application ships without mock API data or test authentication.

## Screenshots

- [Sign-in](output/playwright/task2/01-login.png)
- [Patient signup](output/playwright/task2/02-signup.png)
- [Booking confirmation](output/playwright/task2/03-booking-confirmation.png) with an intercepted API response
- [Combined appointment filters](output/playwright/task2/04-appointment-filters.png) with fixture data
- [Appointments on mobile](output/playwright/task2/05-appointments-mobile.png) with fixture data
- [Doctor workspace](output/playwright/task2/06-doctor-panel.png) with an isolated doctor session

## References

- Separate entry points for signing in and creating an account. [NHS Login](https://www.nhs.uk/nhs-services/nhs-login/)
- Doctor specializations and visit choices. [Apollo 24/7 doctor specialties](https://www.apollo247.com/specialties)
- Effect cleanup and route-level splitting. [React useEffect](https://react.dev/reference/react/useEffect) · [React lazy](https://react.dev/reference/react/lazy)
- Client-side navigation. [React Router Link](https://reactrouter.com/api/components/Link)
- Response-status checks and cancellation with AbortController. [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- Credential handling and token-based recovery. [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)

## Author

D25AIML084 — Batch E

ITUE301 Advanced Web Development Frameworks, CHARUSAT
