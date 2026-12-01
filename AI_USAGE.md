# AI Usage & Verification Log (`AI_USAGE.md`)

## Tools Used
- **Antigravity AI Coding Assistant** (integrated in the IDE)

## Tasks Supported
- Breaking down `Design_Round.md` into a phased implementation plan.
- Scaffolding React + TypeScript components with Ant Design (`WarehouseGrid`, `WarehouseFloor`, `NavBar`, `RoleGuard`, and page views for `TechnicianPage`, `AuditorPage`, `ShuttlePage`, `AdminPage`).
- Setting up Playwright configuration (`playwright.config.ts`) and E2E test scaffolding (`tests/wms.spec.ts`, `tests/helpers/auth.ts`).
- Drafting initial documentation (`README.md`, `DESIGN.md`, `AI_USAGE.md`).

## Verification & Corrections Made
- **Vite & Playwright evaluator compatibility**: Updated `vite.config.ts` and `package.json` `start` script so `HOST`, `PORT`, and `API_BASE_URL` / `VITE_API_BASE_URL` are respected without CLI flag overrides, and ensured `playwright.config.ts` does not launch a competing `webServer`.

## Remaining Uncertainty
- End-to-end execution of `npm test` against the Django backend (`warehouse-api`) and hosted deployment URLs still needs to be run and recorded once `warehouse-api` is implemented and seeded.
