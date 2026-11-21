# Training Log (SAP CAP + Fiori)

A training log app for logging runs and shoes and seeing weekly kilometres, built the SAP way: a **CAP** backend (Node.js, CDS data model, OData service), a **Fiori elements** UI generated from annotations, SQLite locally, and later **SAP BTP** (Cloud Foundry, then Kyma, which is Kubernetes) with CI/CD through GitHub Actions. It's a learning and portfolio project. The app stays small; the ambition goes into how it's built and shipped.

Mock-ups of the target screens: https://claude.ai/artifact/LFdy4oFGWGTDh2R7V8fH4T (run list, run detail, log-a-run form with a validation error).

## How we work (important)

- **I write all the code myself**, including CDS models, annotations, Dockerfiles and Kubernetes files. Claude guides and reviews; it does not write or edit project code. I need to own and be able to explain every line.
- Explain each step in small pieces: what we're doing, why, then a short example that uses *different* names or data, so I apply it myself. Break it down further when I say I'm lost.
- Use plain language, exact commands and exact VS Code clicks.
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

1. ⏳ CAP project and CDS data model (runs, shoes), running locally with SQLite
2. Service and OData API: test it in the browser
3. Fiori elements UI: list, detail and form pages from annotations
4. Logic and tests: validation (no negative distances), weekly totals
5. Docker, then CI: GitHub Actions runs the tests on every push
6. Deploy to BTP: Cloud Foundry first, then Kyma (Kubernetes)
7. HANA Cloud: swap SQLite for SAP's database

## Where I'm up to

**2026-11-21:** repo created (`fullStackTrainingLog`), CLAUDE.md and LEARNING.md added. Next: stage 1. Install the CDS extension and `@sap/cds-dk`, check `cds version`, then `cds init` and `cds watch`.

**Tidy-up:** README.md was saved as UTF-16 (GitHub may show it oddly). Re-save it as UTF-8 and write a proper README later.
