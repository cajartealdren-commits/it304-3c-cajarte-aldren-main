# Bagong Tanaw Artifact Catalog (IT304)

> **Municipal Museum Collection & Exhibit Tracking System** — A web-based Museum Collection Catalog CRUD system built for **IT304 (BSIT-3C)** using **React (Vite)**, **PHP (PDO)**, and **MySQL**.

---

## Purpose

- **Digitize Collection Records:** Replaces manual logbooks and spreadsheets with a centralized, searchable database of museum artifacts.
- **Track Provenance & Placement:** Stores each artifact's unique accession number, category, origin, era/period, gallery location, acquisition year, curatorial notes, and photo.
- **Monitor Conservation Status:** Tracks item conditions (`Excellent`, `Good`, `Fair`, `Needs Restoration`) and highlights artifacts requiring restoration.
- **Role-Based Access Control:** Protects catalog records behind session-based authentication with **Curator** (full CRUD + image upload) and **Visitor** (view-only browsing) accounts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 + Vite (`frontend/`) |
| **Backend** | PHP 8+ with PDO prepared statements (`api/`) |
| **Database** | MySQL (`database.sql`) |

---

## Features

- **Interactive Pull-String Lamp Login & Logout:** Dark-themed login screen featuring an interactive SVG desk lamp (`PullStringLamp.jsx` + `LoginPage.jsx`). The login form stays hidden while the lamp is OFF; pulling the string down turns the lamp ON with warm lighting, floating particles, and reveals the glassmorphism login card. Includes Show/Hide password toggle, Remember Me, and PHP session authentication (`api/auth.php`) using `password_hash()` and `password_verify()`.
- **Role-Based Permissions:**
  - **Curator (`admin`):** Full Create, Read, Update, Delete access and artifact image uploads.
  - **Visitor (`visitor`):** View-only access to browse, search, filter, and inspect artifact details (create, edit, delete, and upload are blocked both in the UI and on the PHP API).
- **Artifact Image Upload (Server Storage):** Upload `JPG`, `PNG`, `WEBP`, or `GIF` images (max 5 MB) via `api/upload.php` into `api/uploads/`, served securely via `api/image.php`, with thumbnails in the catalog table and full previews in the detail modal.
- **Dark Glassmorphism Dashboard:** Matching dark charcoal and warm gold UI (`App.css`) with live summary cards (`Total Artifacts`, `Categories`, `Excellent / Good`, `Needs Restoration`) and instant search/category/condition filtering.

---

## Project Structure

```text
api/
  auth.php                 # Login, session check, and logout endpoints
  artifacts.php            # Protected CRUD REST endpoint (Curator write, Visitor read-only)
  upload.php               # Image upload endpoint (Curator only, saves to api/uploads/)
  image.php                # Safe image serving endpoint
  uploads/                 # Server storage for uploaded artifact images
  db.php                   # PDO database connection and JSON helpers
  health.php               # API and database health check
  config.local.example.php # Local database config template
frontend/
  src/
    components/
      LoginPage.jsx        # Dark glassmorphism login page with Remember Me & toggles
      LoginPage.css        # Login page styles, animations, and responsive layout
      PullStringLamp.jsx   # Interactive SVG pull-string desk lamp & light beam
    App.jsx                # Session handling, role-based UI, and Artifact Catalog CRUD
    App.css                # Dark charcoal & gold dashboard styling
    api.js                 # Relative /api/* fetch & upload wrapper
  dist/                    # Production build (commit before pushing)
database.sql               # Database schema (artifacts, users) and sample data
LICENSE                    # Copyright © 2026 MC MAN. All Rights Reserved.
```

---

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

### Default Accounts

| Role | Username | Password | Access |
|---|---|---|---|
| **Curator** | `admin` | `admin123` | Full CRUD + Image Upload |
| **Visitor** | `visitor` | `visitor123` | View-Only |

---

## Deployment Build

Before pushing changes to GitHub:

```bash
cd frontend
npm run build
```

Commit the updated `frontend/dist/` folder along with your changes.

---

## License & Copyright

Copyright © 2026 **MC**. All Rights Reserved.
