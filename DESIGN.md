# System Design & Engineering Decisions (`DESIGN.md`)

## 1. Interpretation of the Brief

The application models a compact **5×5 warehouse floor** (`A1`–`E5`):
- **A1** is a **transient transfer point** where pallets enter (Load) and exit (Unload) the warehouse. It never holds stock persistently.
- The remaining **24 cells** (`A2`–`A5`, `B1`–`E5`) are **storage locations**, each holding at most **one pallet**.
- Shuttle movements are treated as atomic, immediate state transitions in the database.

---

## 2. Architecture Overview

```
┌─────────────────────────┐       HTTPS / JSON (JWT)       ┌──────────────────────────┐
│  React + TypeScript UI  │ ◄────────────────────────────► │  Django REST Framework   │
│  (Vite + Ant Design)    │                                │  (SimpleJWT + ORM)       │
└─────────────────────────┘                                └────────────┬─────────────┘
                                                                        │
                                                           ┌────────────▼─────────────┐
                                                           │  SQLite (local eval) /   │
                                                           │  PostgreSQL (hosted)     │
                                                           └──────────────────────────┘
```

### Frontend Structure (`warehouse-ui`)
- **Routing (`react-router` v8)**: Declarative `<BrowserRouter>` + `<Routes>` with `<RequireAuth>` and `<RoleGuard>` wrapper components, and `<NavBar>` providing `<Outlet />` layout + role-filtered navigation.
- **Auth (`src/auth/`)**: `AuthProvider` stores JWT tokens in `sessionStorage`, fetches `/api/auth/me/` on mount to restore session across refreshes, and exposes `user`, `loading`, `login()`, and `logout()`.
- **Reusable Floor Component (`src/components/WarehouseFloor.tsx` + `WarehouseGrid.tsx`)**: Shared across the main Warehouse Map (`/`), `TechnicianPage` (`/technician`), and `AdminPage` (`/admin`).

---

## 3. Data Model & Relationships

- **`User`**: Extends `AbstractUser` with `role` (`admin` | `auditor` | `technician`).
- **`StorageLocation`**: 25 seeded rows (`A1`–`E5`), with `is_transfer_point=True` only for `A1`.
- **`Pallet`**: `pallet_number`, `barcode`, `item_name`, `quantity`, `loaded_at`, `unloaded_at`, `is_in_stock`, and a `OneToOneField` to `StorageLocation` (nullable when unloaded).
- **`Shuttle`**: Single DB-backed record (`identifier`, `status` in `idle|active|maintenance`, `battery_percentage`).
- **`OccupancySnapshot`**: Daily snapshot (`date`, `occupied_count`, `free_count`) for the 7-day auditor history.
- **`OperationLog`**: Audit trail of every `load` and `unload` operation with `performed_by` and timestamp.

---

## 4. Roles & Access Control (RBAC)

| Feature / Route | Admin | Technician | Auditor |
|---|---|---|---|
| Warehouse Map (`/`) | Read + Load/Unload | Read + Load/Unload | Read-Only |
| Technician Ops (`/technician`) | Allowed | Allowed | 403 Blocked |
| Shuttle Status (`/shuttle`) | Allowed | Allowed | Allowed |
| Auditor Dashboard (`/auditor`) | Allowed | 403 Blocked | Allowed |
| Admin Ops (`/admin`) | Allowed | 403 Blocked | 403 Blocked |

Role restrictions are enforced in the UI (`RoleGuard` + conditional menu/buttons) **and** on the backend via DRF permission classes (`IsAdminOrTechnician`, `IsAdminOrAuditor`).

---

## 5. Key Workflows & Real-Time Sync

1. **Warehouse Map & 5-Second Sync**:
   - `WarehouseFloor` uses `usePolling(fetchLocations, 5000)` to poll `GET /api/warehouse/locations/` every 5 seconds, ensuring changes from another session appear within the 5-second requirement.
   - Each cell displays colour **plus** an icon and text label (`FREE`, `OCCUPIED`, `TRANSFER`) so colour is never the sole indicator.
   - On narrow/mobile screens, the 5×5 grid is wrapped in an `overflowX: 'auto'` container with `minWidth: 540` so cells remain readable and tappable.
2. **Load Pallet**:
   - Triggered via "Load Pallet" button or by clicking any green (`FREE`) cell (pre-filling `destination`).
   - Submits `POST /api/warehouse/load/` with `pallet_number`, `barcode`, `item_name`, `quantity`, and `destination`.
3. **Unload Pallet**:
   - Clicking an occupied cell opens the Pallet Details modal; Technicians/Admins see an "Unload Pallet" button with a `Popconfirm` dialog calling `POST /api/warehouse/unload/{label}/`.
4. **Shuttle Status**:
   - `/shuttle` fetches `GET /api/shuttle/` from the database and displays identifier, status tag, and battery progress bar.

---

## 6. Auditor Historical Table Definition

- The Auditor Dashboard (`/auditor`) displays:
  1. Current occupancy statistics (`occupied_count`, `free_count`, total pallets in stock).
  2. **Past 7 Days — Daily Occupancy History** as a sortable `<Table>` (Date, Occupied, Free, Occupancy %).
  3. **Current Pallets in Warehouse** as a searchable, sortable `<Table>`.
- **Definition of Daily Values**: Each row in `OccupancySnapshot` represents the **end-of-day (23:59) occupancy snapshot** for that calendar date (`occupied_count + free_count = 24`). Historical rows for the past 7 days are seeded reproducibly by `seed_demo`, and today's snapshot reflects the current live state.

---

## 7. Validation, Failure Handling & Trade-Offs

- **Validation**: Client-side Ant Design form rules require all fields and `quantity >= 1`; backend validates uniqueness of in-stock `pallet_number`/`barcode`, verifies `destination` is not `A1`, and checks cell availability atomically.
- **API Unreachability**: `WarehouseFloor`, `ShuttlePage`, and `AuditorPage` display non-blocking `Alert` banners if the API is unreachable, while `usePolling` continues retrying.
- **Trade-Offs / Deferred Work**:
  - **Table vs. Chart**: Used a sortable table for the 7-day history instead of a chart for exact numeric clarity.
  - **Admin User Management**: User account CRUD was deferred to keep scope focused on core warehouse operations.
  - **Polling vs. WebSockets**: 5-second polling was chosen over Django Channels/WebSockets to avoid Redis/ASGI complexity on free hosting.
