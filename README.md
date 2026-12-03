# MuseoTanaw: Museum Collection Catalog (BSIT-3C)

A simple web-based **Museum Collection Catalog** CRUD system built for the **IT304 Final Project** using **React (Vite)**, **PHP (PDO)**, and **MySQL**.

## Purpose

- **Digitize Collection Records:** Replaces manual logbooks and spreadsheets with a centralized, searchable database of museum artifacts.
- **Track Provenance & Placement:** Stores each artifact's unique accession number, category, origin, era/period, gallery location, acquisition year, and curatorial notes.
- **Monitor Conservation Status:** Tracks item conditions (`Excellent`, `Good`, `Fair`, `Needs Restoration`) and highlights artifacts requiring restoration.
- **Access Control:** Protects catalog records behind session-based authentication so only authorized museum staff can view or modify entries.

## Tech Stack

- **Frontend:** React 19 + Vite (`frontend/`)
- **Backend:** PHP 8+ with PDO prepared statements (`api/`)
- **Database:** MySQL (`database.sql`)

## Features

- **Interactive Pull-String Lamp Login & Logout:** Dark-themed login screen featuring an interactive SVG desk lamp (`PullStringLamp.jsx` + `LoginPage.jsx`)—the login form stays hidden while the lamp is OFF, and pulling the string down turns the lamp ON with warm lighting, floating particles, and reveals the glassmorphism login card. Includes Show/Hide password toggle, Remember Me, and PHP session authentication (`api/auth.php`) using `password_hash()` and `password_verify()`, with `api/artifacts.php` protected against unauthenticated requests.
- **Dark Glassmorphism Dashboard:** Matching dark charcoal and warm gold UI (`App.css`) for the Museum Collection Catalog.
- **Summary Dashboard:** Live counts for Total Artifacts, Categories, Excellent/Good items, and items marked `Needs Restoration`.
- **Search & Filter:** Filter artifacts by keyword (accession number, title, origin, gallery, description), category, and condition status.
- **Artifact CRUD:**
  - **Create:** Add new artifacts with validation and duplicate accession number checks.
  - **Read:** Inspect full artifact details and curatorial notes in a modal.
  - **Update:** Edit existing artifact records.
  - **Delete:** Remove artifacts with confirmation.

## Project Structure

```text
api/
  auth.php                 # Login, session check, and logout endpoints
  artifacts.php            # Protected CRUD REST endpoint for artifacts
  db.php                   # PDO database connection and JSON helpers
  health.php               # API and database health check
  config.local.example.php # Local database config template
frontend/
  src/
    components/
      LoginPage.jsx        # Dark glassmorphism login page with Remember Me & toggles
      LoginPage.css        # Login page styles, animations, and responsive layout
      PullStringLamp.jsx   # Interactive SVG pull-string desk lamp & light beam
    App.jsx                # Session handling and Museum Collection Catalog CRUD
    App.css                # Dark charcoal & gold dashboard styling
    api.js                 # Relative /api/* fetch wrapper
  dist/                    # Production build (commit before pushing)
database.sql               # Database schema (artifacts, users) and sample data
LICENSE                    # Copyright © 2026 MC MAN. All Rights Reserved.
```

## Local Setup (XAMPP)

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`), create a database named `it304_local`, and import `database.sql`.
3. Copy `api/config.local.example.php` to `api/config.local.php` (edit only if your MySQL credentials differ from XAMPP defaults).
4. Verify the API at `http://localhost/it304-3c-cajarte-aldren-main/api/health.php` (should return `"db":"ok"`).
5. Install frontend dependencies and start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.

### Default Login
- **Username:** `admin`
- **Password:** `admin123`

## Deployment Build

Before pushing changes to `dev`:

```bash
cd frontend
npm run build
```

Commit the updated `frontend/dist/` folder along with your changes.

## License & Copyright

Copyright © 2026 **MC MAN**. All Rights Reserved.

