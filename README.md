# Warehouse Management System (WMS) — Frontend

A **React + TypeScript** web application for managing a 5×5 grid warehouse, shuttle status, pallet loading/unloading, and auditor occupancy reporting, paired with a **Django REST Framework** backend for IIT Bombay full stack web developer.

---

## Links

- **UI Repository**: `https://github.com/tmotagam/wms-ui`
- **API Repository**: `https://github.com/tmotagam/wms-api` (see API `README.md` for backend setup)
- **Hosted UI**: `<https://wms-ui-lake.vercel.app>`
- **Hosted API**: `https://warehouse-api-yhsw.onrender.com`
- **Hosted Login**: `<https://wms-ui-lake.vercel.app/login>`
- **Design Document**: [DESIGN.md](./DESIGN.md)
- **AI Usage Log**: [AI_USAGE.md](./AI_USAGE.md)

---

## Supported Runtimes

- **Node.js**: `>= 20.x` (tested on Node 20+)
- **npm**: `>= 10.x`
- **Python (API)**: `3.11+`

---

## Demo Accounts

| Role | Username | Capabilities |
|---|---|---|
| **Admin** | `demo_admin` | Warehouse map, Load/Unload pallets, Shuttle status, Auditor dashboard, Admin operations |
| **Auditor** | `demo_auditor` | Read-only Warehouse map, Shuttle status, Auditor dashboard (stats & 7-day history table) |
| **Technician** | `demo_technician` | Warehouse map, Load/Unload pallets, Shuttle status |


---

## Local Setup & Execution

### 1. Backend (`warehouse-api`)

```bash
cd warehouse-api
python -m venv venv
# Windows: venv\Scripts\activate | Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

### 2. Frontend (`warehouse-ui`)

```bash
cd warehouse-ui
npm install
npm start
```

`npm start` honors `HOST` (default `0.0.0.0`) and `PORT` (default `5173`) via `vite.config.ts`.

---

## Environment Variables

See [`.env.example`](./.env.example) for a complete template.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the Django API | `http://localhost:8000` |
| `API_BASE_URL` / `REACT_APP_API_BASE_URL` | Fallback API URL mappings in `vite.config.ts` | `http://localhost:8000` |
| `HOST` | Dev server bind host | `0.0.0.0` |
| `PORT` | Dev server port | `5173` |
| `UI_BASE_URL` / `BASE_URL` | Target UI URL for Playwright | `http://localhost:5173` |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Output path for Playwright JSON reporter | `playwright-report.json` |
| `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD` | Demo admin credentials for seeding & tests | — |
| `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD` | Demo auditor credentials for seeding & tests | — |
| `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` | Demo technician credentials for seeding & tests | — |

---

## Running Playwright E2E Tests

Ensure both the Django API (`seed_demo` executed) and Vite UI server are running, and export the `EVAL_*` credentials in your shell:

```bash
npx playwright install chromium
npm test
```

- **Default command**: `npm test` (`npx playwright test`)
- **Browser**: Chromium (headless)
- **Reporters**: `list` + `json` (writes to `PLAYWRIGHT_JSON_OUTPUT_FILE`)
- **Test file**: `tests/wms.spec.ts` (covers login redirect, 5×5 map + A1 transfer point, load/unload workflow, RBAC 403 guard, auditor tables, and DB-backed shuttle status)

> **Recorded test results**: **5 passed (0 failed, 0 skipped)** — all 5 Playwright E2E tests in `tests/wms.spec.ts` passed on Chromium (headless) via `npm test`.

---

## Known Limitations & Trade-Offs

- **Auditor 7-day history**: Rendered as a sortable **table** (`antd` `Table`) rather than a chart for direct numeric inspection.
- **Admin user management**: Account CRUD (create/edit/reset password/delete) is deferred; `AdminPage` focuses on full warehouse operational control.
- **Polling interval**: Uses 5-second HTTP polling (`usePolling`) instead of WebSockets to satisfy the 5-second cross-session update requirement with minimal complexity.
- **Hosted cold starts**: Free-tier backend hosting may sleep after inactivity and take ~30–60s on the first request.
