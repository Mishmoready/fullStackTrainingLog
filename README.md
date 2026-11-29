# Training Log

![Tests](https://github.com/Mishmoready/fullStackTrainingLog/actions/workflows/tests.yml/badge.svg)

A small app for logging runs and tracking weekly kilometres, which I'm using to learn how business software is built, tested and shipped. The app stays deliberately small; the focus is on doing each layer properly.

![Tests](https://github.com/Mishmoready/fullStackTrainingLog/actions/workflows/tests.yml/badge.svg)

## What works today

- **Data model** in CDS: a `Runs` entity (date, distance, duration, run type, notes) with generated IDs and audit fields (`createdAt`, `modifiedAt`).
- **REST/OData V4 API**: `TrainingService` exposes runs at `/odata/v4/training/Runs`, with filtering, sorting and paging, e.g. `Runs?$filter=distanceKm gt 8&$orderby=runDate desc`.
- **Sample data** loaded from CSV into a local SQLite database on startup.
- **Input validation:** a run's distance must be between 1 and 100 km, enforced by one `@assert.range` annotation in the data model. Anything outside is rejected with `400 Bad Request` and a clear message ("Enter a value between 1 and 100.").
- **Automated API tests** with Playwright (6 tests): the sample runs are listed, bad distances are rejected, and the boundaries are tested on and just past each limit (0.99 ✗, 1 ✓, 100 ✓, 100.01 ✗). The validation was written test-first: each test was seen failing before the code made it pass. Tests that create runs delete them again, so the tests can run in parallel without affecting each other. Playwright starts the server by itself before the tests run.
- **Continuous integration:** GitHub Actions runs every test on a fresh machine on every push and pull request.

## Tech stack

- **Back end:** SAP CAP (Cloud Application Programming model) on Node.js
- **Data model and API:** CDS, OData V4
- **Database:** SQLite (local), SAP HANA Cloud (planned)
- **Testing:** Playwright (TypeScript)
- **CI:** GitHub Actions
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
- **Distance must be 1 to 100 km.** The upper limit catches typos (like `1000` instead of `10.00`), and anything under 1 km is a warm-up or cool-down rather than a run worth logging. The rule lives in the data model, so every way of saving a run is checked, not just the UI.
- **The data model and the API are separate layers.** `db/` defines what's stored, and `srv/` defines what's exposed, so the API can change without touching the tables.

## Roadmap

- [x] Data model and OData API
- [x] Automated API tests (with Playwright)
- [ ] Shoes, linked to runs, with total km per shoe
- [x] Validation (1 to 100 km), written test-first, with boundary tests
- [ ] Weekly kilometre totals
- [ ] Fiori elements UI (list, detail and form pages)
- [x] GitHub Actions pipeline that runs the tests on every push
- [ ] Docker
- [ ] Deployment to SAP BTP (Cloud Foundry, then Kyma/Kubernetes)
- [ ] The same app rebuilt in ABAP (RAP and classic ABAP)

## Notes

[LEARNING.md](LEARNING.md) holds my running notes on concepts, commands and gotchas as I learn them.
