# Training Log (SAP CAP + Fiori)

A training log app for logging runs and shoes and seeing weekly kilometres, built the SAP way, and in both of SAP's modern programming models, **ABAP RAP** as well as CAP, plus the classic ABAP that S/4HANA jobs still ask for (ALV, BAPIs, BAdIs, forms). The main version has a **CAP** backend (Node.js, CDS data model, OData service), a **Fiori elements** UI generated from annotations, SQLite locally, and later **SAP BTP** (Cloud Foundry, then Kyma, which is Kubernetes) with CI/CD through GitHub Actions. It's a learning and portfolio project. The app stays small; the ambition goes into how it's built and shipped.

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
2. ⏳ Service and OData API: test it in the browser
3. Fiori elements UI: list, detail and form pages from annotations
4. **ABAP track:** the same app rebuilt in ABAP, covering what S/4HANA ABAP developer job ads ask for (modern *and* classic ABAP). ABAP code goes into this repo with abapGit, in its own folder.
   - **System:** most likely the local **ABAP Platform trial** (Docker), because it allows both RAP and classic ABAP. As far as we know, the BTP ABAP environment trial only allows *ABAP Cloud*, so no ALV, Smart Forms or user exits. This PC has 32 GB RAM and plenty of disk. Before installing, check SAP's current hardware needs, licence length and renewal, and whether it needs an account or card.
   - 4a. **Tables and OO-ABAP:** database tables for runs and shoes, plus a class holding the weekly-km logic, tested with **ABAP Unit**.
   - 4b. **RAP:** CDS view entities, behaviour definition, a validation (no negative distances) in the behaviour class, OData V4 service, Fiori elements preview. Then compare it with the CAP version.
   - 4c. **ALV report:** a classic report showing weekly km per shoe, built with `CL_SALV_TABLE`.
   - 4d. **BAPI-style function module and a BAdI:** a remote-enabled function module that creates a run and returns messages the BAPI way (a `RETURN` table), plus our own BAdI (e.g. a "shoe is worn out" rule) and an implementation of it.
   - 4e. **Form:** a printable monthly summary as a Smart Form. Adobe Forms needs an extra server (ADS) that the trial may not include, so check that first.
   - 4f. **Quality:** ATC code checks, the debugger, SQL trace (ST05) and runtime analysis (SAT) on the ALV report, and a short technical design document.
   - Stretch: an IDoc with our own message type that sends a run to another system.
5. Logic and tests: validation (no negative distances), weekly totals
6. Docker, then CI: GitHub Actions runs the tests on every push
7. Deploy to BTP: Cloud Foundry first, then Kyma (Kubernetes)
8. HANA Cloud: swap SQLite for SAP's database

## Where I'm up to

**2026-11-21:** repo created (`fullStackTrainingLog`), CLAUDE.md and LEARNING.md added. Tools installed: `@sap/cds-dk` 10.2.1 on Node 26.13.0, SAP CDS Language Support plus the SAP full-stack extension pack. Next: `cds init` in this folder, `npm install`, `cds watch`, then the first CDS entity (`Runs`).

**2026-11-22:** expanded roadmap step 4 into a full ABAP track (OO-ABAP, ABAP Unit, RAP, ALV, BAPI-style function module, BAdI, Smart Form, performance tools). This came from an S/4HANA ABAP developer job ad.

**2026-11-22 (later):** applying for a Tower Limited Junior Software Engineer role (Java/C#, Azure). Decided: this app stays **CAP on Node.js**; Java evidence comes from a separate small Java + JUnit TDD project (own folder and repo). Step 1 done: `cds init` + `cds add nodejs` (CAP 10 makes no runtime without it), first entity `traininglog.Runs` in `db/schema.cds` (runDate, distanceKm, durationSeconds, runType, notes; `cuid, managed`). Step 2 started: `TrainingService` in `srv/trainingdocs.cds` (may be renamed) exposes Runs at `/odata/v4/training/Runs`, and it works. Next: sample data via `cds add data` → `db/data/traininglog-Runs.csv`, then README, then commit.

Sample data added (`db/data/traininglog-Runs.csv`) and README written and pushed (what works, stack, how to run, design decisions, roadmap). The README's roadmap promises "validation written test-first", so write the test before the code. CV updated for Tower, with the repo linked. Keep the README's "What works today" section current, because recruiters will read it.

**2026-11-22 (evening):** applied for Les Mills International, QA Automation Engineer (Playwright, JS/TS/Node, CI/CD). The CV says "Next: automated tests (API tests for validation, Playwright end-to-end tests) run by GitHub Actions on every push", so testing and CI move ahead of the ABAP track. There's no Fiori UI yet, so Playwright starts with **API tests** against the OData service; UI tests follow in step 3. Plan: (1) `npm init playwright@latest`, (2) first test: GET Runs returns the sample runs, (3) test-first: a run with a negative distance is rejected (red), then the validation in CAP (green), (4) GitHub Actions runs them on every push.

Done (1) and (2), commit `724d614`: Playwright 1.65.1, TypeScript, tests in `e2e/`, Chromium only for now (Firefox/WebKit come back with UI tests). `playwright.config.ts` has `baseURL` and `webServer` (`npm run start`, port 4004, `reuseExistingServer: !process.env.CI`). `e2e/runs.spec.ts` checks GET `/odata/v4/training/Runs` returns the 5 sample runs. Moses watched it fail on purpose first. **2026-11-25:** README updated: the Playwright test in "What works today", Testing in the tech stack, a "Running the tests" section, and a ticked roadmap line. Next: (3) the negative-distance test (red), then the validation in CAP (green). **2026-11-28:** red done. The second test in `e2e/runs.spec.ts` POSTs a full valid run with `distanceKm: -1` and gets `Expected: 400, Received: 201`. (An earlier version had `runDate: 5`, which gave a false green.) Next: green with `@assert.range: [(0),_]` on `distanceKm` in `db/schema.cds` (open bounds need cds 8.5+). The docs don't state the HTTP status for a failed `@assert.range`, so the test will tell us. **Green done (commit `14a7565`):** `distanceKm : Decimal(5, 2) @assert.range: [1, 100]`. Moses chose 1–100 km, both ends included. A failed check returns 400 with code `ASSERT_RANGE`, target `distanceKm`, message "Enter a value between 1 and 100." **Flaky test fixed (commits `6d65764`, `e3ea2af`):** test 1 now checks the 5 sample notes with `expect.arrayContaining` instead of an exact count (it had failed once when it ran in parallel with the 1 km test). Test 3 POSTs a 1 km run, expects 201, then DELETEs it by `ID` and expects 204. The run in `.map` is typed as `(run: { notes: string })`. 3 passed on 3 runs in a row. **Boundary tests done (commit `a8bc962`):** 6 tests covering −1 ✗, 0.99 ✗, 1 ✓, 100 ✓, 100.01 ✗ (the accepted ones DELETE their run). Red experiment done: with `[0, 1000]` exactly the 0.99 and 100.01 tests failed. Later the tests caught a real typo (`[0, 100]`) before it was committed. Optional tidy-ups: rename "adding run accepted" and "adding a 100km run accepted" to "a run of exactly 1/100 km is accepted"; the five POST blocks repeat, so they could share a helper. **GitHub Actions done (2026-11-28, commit `19834a8`):** `.github/workflows/tests.yml`, written by Moses, runs on push and pull_request on `ubuntu-latest`: checkout@v7 → setup-node@v7 (Node 26, npm cache) → `npm ci` → `npx playwright install --with-deps chromium` → `npx playwright test`. The first run was green in 37 s. Ideas for next: watch CI go red once on purpose (on a branch, via a pull request); upload the Playwright HTML report as an artifact when tests fail; a status badge in the README; update the README's "What works today"; note that `retries: 2` on CI can hide flaky tests (Playwright marks them "flaky"). Then step 3 of the roadmap: the Fiori elements UI and Playwright UI tests. When tests start creating runs, the "exactly 5" check needs rethinking.
