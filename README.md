# Training Log

A small app for logging runs and tracking weekly kilometres, which I'm using to learn how business software is built, tested and shipped. The app stays deliberately small; the focus is on doing each layer properly.

## What works today

- **Data model** in CDS: a `Runs` entity (date, distance, duration, run type, notes) with generated IDs and audit fields (`createdAt`, `modifiedAt`).
- **REST/OData V4 API**: `TrainingService` exposes runs at `/odata/v4/training/Runs`, with filtering, sorting and paging, e.g. `Runs?$filter=distanceKm gt 8&$orderby=runDate desc`.
- **Sample data** loaded from CSV into a local SQLite database on startup.
- **Automated API test** with Playwright: checks that `/odata/v4/training/Runs` returns the 5 sample runs. Playwright starts the server by itself before the test runs.

## Tech stack

- **Back end:** SAP CAP (Cloud Application Programming model) on Node.js
- **Data model and API:** CDS, OData V4
- **Database:** SQLite (local), SAP HANA Cloud (planned)
- **Testing:** Playwright (TypeScript)
- **Version control:** Git and GitHub

## Run it locally

Needs Node.js 22 or newer.

```bash
npm install -g @sap/cds-dk
git clone https://github.com/Mishmoready/fullStackTrainingLog.git
cd fullStackTrainingLog
npm install
cds watch
```

Then open <http://localhost:4004/odata/v4/training/Runs>.

## Running the tests

```bash
npx playwright install chromium
npx playwright test
```

Playwright starts the CAP server itself, so `cds watch` won't need to run. To check the results page afterwards: `npx playwright show-report`.

## Design decisions

- **Duration is stored in whole seconds**, not as a time type, so totals and averages are simple arithmetic.
- **Pace is not stored.** It's derived from distance and duration, so it can never go out of sync.
- **The data model and the API are separate layers.** `db/` defines what's stored, and `srv/` defines what's exposed, so the API can change without touching the tables.

## Roadmap

- [x] Data model and OData API
- [x] First automated API test (with Playwright)
- [ ] Shoes, linked to runs, with total km per shoe
- [ ] Validation (no negative distances), written test-first
- [ ] Weekly kilometre totals
- [ ] Fiori elements UI (list, detail and form pages)
- [ ] Docker and a GitHub Actions pipeline that runs the tests on every push
- [ ] Deployment to SAP BTP (Cloud Foundry, then Kyma/Kubernetes)
- [ ] The same app rebuilt in ABAP (RAP and classic ABAP)

## Notes

[LEARNING.md](LEARNING.md) holds my running notes on concepts, commands and gotchas as I learn them.
