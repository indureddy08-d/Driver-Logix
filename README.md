# Driver Log Book / ELD Trip Planner

## Overview

This repository contains a full-stack web application for planning commercial truck trips and generating HOS-compliant ELD-style log sheets.

The app is designed as a role-based logistics portal with two primary user experiences:
- **Truck Driver**: for trip planning, route compliance, and ELD logging
- **Fleet Manager**: for posting dispatches, monitoring drivers, and tracking fleet status

The frontend is a React app built with Vite. The backend is a Django REST API that handles routing, HOS compliance, trip planning, and log-sheet generation.

---

## App Flow

1. The first screen is the **role-selection landing page**.
2. Users choose either the **Truck Driver** or **Fleet Manager** portal.
3. Each portal has its own signup/login flow and dashboard.

### Driver flow
- Landing page -> `/driver/login` or `/driver/signup`
- After login -> `/driver/dashboard`
- Driver actions: accept dispatches, plan trips, view HOS status, load recent trips, and print ELD logs

### Manager flow
- Landing page -> `/manager/login` or `/manager/signup`
- After login -> `/manager/dashboard`
- Manager actions: post dispatches, track drivers, view open/accepted/completed jobs, and oversee fleet operations

---

## User Journeys

The app begins with a role-selection landing page. From there, users choose either the **Truck Driver** or **Fleet Manager** portal:

- **Truck Driver**: logs in or signs up, then lands on the Driver Dashboard.
  - The dashboard shows available dispatches, accepted trips, completed trips, and HOS status.
  - Drivers can accept dispatches, plan trips, review route and HOS compliance, and generate ELD-style log sheets.
  - Recent trips are stored locally so drivers can quickly reload previous plans.

- **Fleet Manager**: logs in or signs up, then lands on the Manager Dashboard.
  - The manager dashboard shows total dispatches, active drivers, completed jobs, and open assignments.
  - Managers can post new dispatches, track driver progress, and oversee fleet operations.

This role-based flow makes the application easy to understand for both dispatch coordinators and drivers.

---

## Key Features

- Trip planning with current location, pickup, and dropoff inputs
- HOS compliance tracking for 70-hour / 8-day cycle rules
- Automatic 30-minute break scheduling after 8 cumulative driving hours
- Sleeper berth reset handling
- Fuel stop planning for long-haul routes
- Route summary with total distance, on-road days, and cycle hours remaining
- Stop-by-stop timeline with arrival and departure times
- Map display using OpenRouteService when `ORS_API_KEY` is configured
- Fallback routing available when `ORS_API_KEY` is not set
- Printable ELD-style daily log sheets
- Local browser storage for recent trip history

---

## Tech Stack

**Frontend**
- React
- Vite
- Leaflet / OpenStreetMap
- React Router DOM

**Backend**
- Django
- Django REST Framework
- SQLite for local development
- PostgreSQL-ready production settings
- Django CORS headers

---

## Project Structure

```
backend/          # Django REST API — HOS engine, ELD generator, routing
frontend/         # React app — trip form, results, ELD log sheets
README.md
```

**`backend/`** includes apps for trip planning (`trips`), HOS rules (`compliance`), ELD logs (`logs`), and routing (`routing`).

**`frontend/`** contains the React app, UI components, auth pages, route planner views, and trip result screens.

---

## Environment Variables

The backend uses a `.env` file at `backend/.env`. This file should not be committed to source control.

Copy the example file and fill in required values:

```powershell
cd backend
copy .env.example .env
```

Required values:
- `DJANGO_ENV=local`
- `SECRET_KEY`

Optional values:
- `ORS_API_KEY` for OpenRouteService map/routing data

If `ORS_API_KEY` is blank, the app falls back to its built-in routing provider.

---

## Backend Setup

From the `backend/` directory:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver
```

If the `backend/venv` virtual environment already exists, activate it directly:

```powershell
cd backend
.\venv\Scripts\activate
```

The backend API will run at `http://127.0.0.1:8000`.

---

## Frontend Setup

From the `frontend/` directory:

```powershell
cd frontend
npm install
npm run dev
```

The frontend development server runs at `http://localhost:5173`.

---

## Running the Full App

1. Start the backend: `python manage.py runserver` from `backend/` with the virtual environment active.
2. Start the frontend: `npm run dev` from `frontend/`.
3. Open `http://localhost:5173` in your browser.

The frontend expects the backend API at `http://127.0.0.1:8000`.

---

## Testing

**Backend**

```powershell
cd backend
python manage.py test
```

**Frontend**

```powershell
cd frontend
npm run lint
npm run build
```

---

## Notes

- `backend/manage.py` loads `core.settings.local` for development.
- Local development uses `backend/db.sqlite3` by default.
- `frontend/package.json` defines `dev`, `build`, `lint`, and `preview` scripts.
- `ORS_API_KEY` is optional and only required for live OpenRouteService routing.
- This project is meant for planning/demo use and is not a certified ELD device.
