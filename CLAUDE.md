# Training Log (SAP CAP + Fiori)

A training log app for logging runs and shoes and seeing weekly kilometres, built the SAP way, and in both of SAP's modern programming models, **ABAP RAP** as well as CAP, plus the classic ABAP still widely used on S/4HANA (ALV, BAPIs, BAdIs, forms). The main version has a **CAP** backend (Node.js, CDS data model, OData service), a **Fiori elements** UI generated from annotations, SQLite locally, and later **SAP BTP** (Cloud Foundry, then Kyma, which is Kubernetes) with CI/CD through GitHub Actions. It's a learning and portfolio project. The app stays small; the ambition goes into how it's built and shipped.

Mock-ups of the target screens: <https://claude.ai/artifact/LFdy4oFGWGTDh2R7V8fH4T> (run list, run detail, log-a-run form with a validation error).

## How we work (important)

- **I write all the code myself**, including CDS models, annotations, Dockerfiles and Kubernetes files. Claude guides and reviews; it does not write or edit project code. I need to own and be able to explain every line.
- Explain each step in small pieces: what we're doing, why, then a short example that uses *different* names or data, so I apply it myself. Break it down further when I say I'm lost.
- Use plain language, exact commands and exact VS Code clicks.
- **Expand abbreviations:** put the full name in brackets after every abbreviation, at least the first time it appears in a reply, e.g. CAP (Cloud Application Programming model).
- Review by reading the **saved file on disk**. I sometimes forget to save (the ● on the tab).
- Never ask me to paste secrets or tokens into chat, and never print them in logs.
- Ask before running checks while I'm in the middle of something.
- **Keep [LEARNING.md](LEARNING.md) up to date.** When a new concept, command or gotcha comes up, add it in plain words with a short example (no project solutions). Claude may edit LEARNING.md and CLAUDE.md without asking; they're notes, not code.
- Check CAP and BTP commands against SAP's current docs (cap.cloud.sap), not memory.
- **Before any cloud sign-up** (SAP BTP trial or free tier, HANA Cloud), check together whether it needs a card, when it expires and whether it auto-renews.

## Setup on a new computer

1. `git pull` (or `git clone https://github.com/Mishmoready/fullStackTrainingLog.git`)
2. Node.js (CAP 10 needs Node 22 or newer; SAP recommends an LTS version)
3. `npm i -g @sap/cds-dk`, then `cds version` to check
4. VS Code extension: **SAP CDS Language Support** (`sapse.vscode-cds`)
5. If PowerShell blocks npm: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

Routine: `git pull` before starting work, then commit and push when finishing.

## Roadmap

1. ✅ CAP project and CDS data model (runs, shoes), running locally with SQLite (Runs done; Shoes plus the association come later)
2. ✅ Service and OData API: test it in the browser
3. ⏳ Fiori elements UI: list, detail and form pages from annotations
4. **ABAP track:** the same app rebuilt in ABAP, covering both modern *and* classic ABAP as used on S/4HANA. ABAP code goes into this repo with abapGit, in its own folder.
   - **System:** most likely the local **ABAP Platform trial** (Docker), because it allows both RAP and classic ABAP. As far as we know, the BTP ABAP environment trial only allows *ABAP Cloud*, so no ALV, Smart Forms or user exits. This PC has 32 GB RAM and plenty of disk. Before installing, check SAP's current hardware needs, licence length and renewal, and whether it needs an account or card.
   - 4a. **Tables and OO-ABAP:** database tables for runs and shoes, plus a class holding the weekly-km logic, tested with **ABAP Unit**.
   - 4b. **RAP:** CDS view entities, behaviour definition, a validation (no negative distances) in the behaviour class, OData V4 service, Fiori elements preview. Then compare it with the CAP version.
   - 4c. **ALV report:** a classic report showing weekly km per shoe, built with `CL_SALV_TABLE`.
   - 4d. **BAPI-style function module and a BAdI:** a remote-enabled function module that creates a run and returns messages the BAPI way (a `RETURN` table), plus our own BAdI (e.g. a "shoe is worn out" rule) and an implementation of it.
   - 4e. **Form:** a printable monthly summary as a Smart Form. Adobe Forms needs an extra server (ADS) that the trial may not include, so check that first.
   - 4f. **Quality:** ATC code checks, the debugger, SQL trace (ST05) and runtime analysis (SAT) on the ALV report, and a short technical design document.
   - Stretch: an IDoc with our own message type that sends a run to another system.
5. Logic and tests: ✅ validation (1–100 km, test-first, boundary tests); weekly totals to do
6. Docker, then CI: ✅ GitHub Actions runs the tests on every push (done early); Docker to do
7. Deploy to BTP: Cloud Foundry first, then Kyma (Kubernetes)
8. HANA Cloud: swap SQLite for SAP's database

## Where I'm up to

**Repo:** public at github.com/Mishmoready/fullStackTrainingLog (no secrets in it; checked 2026-11-29). Keep it that way: no personal notes in this repo (those stay in Claude's private memory), and keep the README's "What works today" current, because it's the project's front page.

**Done so far**
- **Setup (2026-11-21/22):** `@sap/cds-dk` 10.2.1 on Node 26.13.0. `cds init` + `cds add nodejs` (CAP 10 makes no runtime without it). Entity `traininglog.Runs` in `db/schema.cds` (runDate, distanceKm, durationSeconds, runType, notes; `cuid, managed`). `TrainingService` in `srv/trainingdocs.cds` exposes Runs at `/odata/v4/training/Runs`. 5 sample runs in `db/data/traininglog-Runs.csv`. This app stays CAP on Node.js.
- **Playwright API tests (from commit `724d614`):** Playwright 1.65.1, TypeScript, tests in `e2e/`, Chromium only for now (Firefox/WebKit come back with UI tests). `playwright.config.ts` has `baseURL` and `webServer` (`npm run start`, port 4004, `reuseExistingServer: !process.env.CI`).
- **Validation, test-first (commit `14a7565`):** `distanceKm : Decimal(5, 2) @assert.range: [1, 100]`. Moses chose 1–100 km, both ends included. A failure returns 400, code `ASSERT_RANGE`, target `distanceKm`, message "Enter a value between 1 and 100." The red step first gave a false green (`runDate: 5` was rejected as a bad date), which was fixed.
- **Flaky test fixed (commits `6d65764`, `e3ea2af`):** the list test checks the 5 sample notes with `expect.arrayContaining` instead of an exact count. Tests that create runs DELETE them by `ID` (204). `.map` callback typed as `(run: { notes: string })`.
- **Boundary tests (commit `a8bc962`):** 6 tests: list, −1 ✗, 0.99 ✗, 1 ✓, 100 ✓, 100.01 ✗. Red experiment with `[0, 1000]` failed exactly the 0.99 and 100.01 tests; later they caught a real `[0, 100]` typo before commit.
- **GitHub Actions (commit `19834a8`):** `.github/workflows/tests.yml`, written by Moses: on push and pull_request, `ubuntu-latest`, checkout@v7 → setup-node@v7 (Node 26, npm cache) → `npm ci` → `npx playwright install --with-deps chromium` → `npx playwright test`. First run green in 37 s.
- **README (commit `703081a`, 2026-11-29):** test badge, validation, 6 tests, CI, the 1–100 km design decision (Moses to confirm the wording of the reason), roadmap ticks.

- **Repo made public (2026-11-29)**, pinned on the profile; badge shows passing.
- **Fiori step 3 started (commit `b8865cb`):** viewed via CAP's built-in **Fiori preview** (dev only, auto-disabled in production) from the `cds watch` index page. `app/services.cds` has `using from './runs/annotations';`. `app/runs/annotations.cds` has `UI.LineItem` (runDate, distanceKm, durationSeconds, runType, notes) and a separate `annotate ... with { field @title: '...'; }` block with Moses's labels (units in the labels: "(km)", "(s)").

- **Fiori list and Object Page (commits `02b08fe`, `83c504e`, 2026-11-29):** `UI.SelectionFields` [runDate, distanceKm, runType] (Moses trimmed it from 5), `UI.HeaderInfo` (TypeName 'Run', TypeNamePlural 'Runs', Title = runDate), `UI.FieldGroup #Details` (date, distance, time, type) and `#Notes`, and `UI.Facets` with two `UI.ReferenceFacet` sections, 'Run Info' and 'Notes'. Dates follow the browser's locale; for NZ format, set the browser language to English (New Zealand) or add `sap-ui-language=en-NZ` to the preview URL. Don't hard-code a date pattern.

**Next (Fiori), where the session stopped:** add `annotate TrainingService.Runs with @odata.draft.enabled;` in `srv/trainingdocs.cds` (below the service), then **run the Playwright tests** as a regression check (draft changes create/delete behaviour), then try Create with −3 km in the preview and see where the validation message shows. After that: create/edit with `@odata.draft.enabled` (check the Playwright tests still pass with draft; CAP 10 serves active entities by default to draft-agnostic requests) → a readable duration instead of seconds → generate the real Fiori app into `app/runs/` with SAP Fiori tools → Playwright UI tests. **Deploy** after that: check SAP BTP trial terms together (card, expiry, renewal) first; on BTP, SQLite resets on restart (fine for a demo), and the Fiori preview needs `cds.fiori.preview: true` or a real app.

**Later / optional:** rename "adding run accepted" and "adding a 100km run accepted" to "a run of exactly 1/100 km is accepted"; share a helper between the five POST blocks; watch CI go red once on purpose via a pull request; upload the Playwright HTML report as an artifact when tests fail; note that `retries: 2` on CI can hide flaky tests (Playwright marks them "flaky"); Shoes entity and weekly totals.
