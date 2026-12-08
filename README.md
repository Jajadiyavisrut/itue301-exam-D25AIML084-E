# itue301-exam-D25AIML084-E

MediSlot Clinic Appointment Booking System for the ITUE301 practical examination, Set B.

## Local development

Use Node.js 24 and start the local MongoDB service. If the local environment files are missing, copy each app's `.env.example` to `.env`. In the backend, generate a local secret with Node.js crypto and keep it in `backend/.env`.

From the repository root, run the backend in one PowerShell terminal.

```powershell
Set-Location backend
npm.cmd ci
npm.cmd run dev
```

In a second terminal from the repository root, run the frontend.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open the frontend at http://localhost:5173. Check the backend at http://localhost:5000/api/v1/health. To build the frontend, run `npm.cmd run build` from `frontend`.

## Bundle Size Comparison

Run `npm.cmd run build` from `frontend`. The table records the main JavaScript bundle sizes reported by Vite. Task 1 uses a static import for `DoctorPanel`.

| Build | Main JavaScript bundle | Raw size | Gzip size |
| --- | --- | ---: | ---: |
| Task 1 with a static import | `index-vJ7-a9kV.js` | 265.76 kB | 84.10 kB |
| Task 2 after lazy loading | Pending | Pending | Pending |
