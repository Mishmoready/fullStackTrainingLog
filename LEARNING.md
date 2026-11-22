# Learning notes

What I've learned building the SAP training log, in plain words, to look back on. My earlier notes (TypeScript, git, `.env`, OAuth, `fetch`) are in the christchurch-run-coach repo's LEARNING.md.

---

## 1. The SAP CAP stack in one picture

```text
Browser   →  Fiori elements UI   (screens generated from annotations)
   ↓ OData
Service   →  CAP service         (srv/ : what the app exposes)
   ↓
Model     →  CDS data model      (db/ : the tables, described in CDS)
   ↓
Database  →  SQLite locally, SAP HANA Cloud later
```

- **CAP** (Cloud Application Programming model): SAP's framework for building the backend. I describe the data and services; CAP builds the database tables and the API for me.
- **CDS** (Core Data Services): the language I describe the data in (`.cds` files).
- **OData**: the API style CAP generates. It's REST plus rules for filtering, sorting and paging, and it's what Fiori speaks.
- **Fiori elements**: SAP UI templates. I add annotations (hints like "show this field in the table") and Fiori builds the screens.
- **BTP** (Business Technology Platform): SAP's cloud, where the app gets deployed later.

---

## 2. CAP commands

- **`npm i -g @sap/cds-dk`** installs the `cds` tool globally (`-g`), so it works in any folder.
- **`cds version`** shows the CAP, Node and npm versions. It's the first thing to check when something odd happens.
- **`cds help <command>`** explains any command, e.g. `cds help init`.
- **`cds init`** creates a CAP project. With no name it uses the current folder; `cds init my-app` makes a new folder. **Gotcha (CAP 10):** plain `cds init` makes only the empty folders (`app/`, `db/`, `srv/`) and *no runtime*, so there's no `package.json` yet. It says "initialized CAP project without a runtime". Add one with `cds add nodejs` (or `cds add java`), or pick it at the start: `cds init my-app --nodejs`.
- **`cds compile <file> --to sql`** shows the database tables CAP would create from a `.cds` file. It's handy to check what a model really means. Example: in a book shop with `namespace bookshop;` and `entity Books`, it prints `CREATE TABLE bookshop_Books (...)`, because the namespace becomes part of every table name.
- **Namespace = the whole app, not one entity.** `namespace bookshop;` gives `bookshop.Books` and `bookshop.Authors`. Naming the namespace after one entity gives odd names like `Books.Books` and `Books.Authors`. By convention it's lowercase.
- **`cds add <feature>`** adds a feature to an existing project, e.g. `cds add nodejs`, `cds add sqlite`, later `cds add mta` for Cloud Foundry.
- **`cds watch`** starts the dev server at <http://localhost:4004> and restarts it every time I save a file.

### Services

- **Model vs service:** `db/` says what's *stored*. `srv/` says what's *exposed* through the API. One table can sit behind several services (e.g. a public read-only one and an admin one).
- **Projection:** `entity Books as projection on bookshop.Books;` gives a window onto a stored entity. It can show every field or only some.
- **`using` gotcha:** `using bookshop.Books from '../db/schema';` imports only `Books`, under that short name. If the service then also defines `Books as projection on Books`, CDS says *"Illegal circular reference"*, because the right-hand `Books` now means the service's own one. Import the namespace instead (`using bookshop from ...`, then `bookshop.Books`), or rename the import (`using { bookshop.Books as StoredBooks }`).
- **URL:** CAP drops "Service" and lowercases the rest, so `CatalogService` is served at `/odata/v4/catalog/`. Check with `cds compile srv --to serviceinfo`.
- **Useful OData URLs:** `/odata/v4/catalog/` lists the entities, `/odata/v4/catalog/$metadata` describes them (fields and types), and `/odata/v4/catalog/Books` returns the data as JSON: `{"value": [...]}`.
- **Port already in use (`EADDRINUSE`):** another server, often an old `cds watch`, is still using port 4004. Stop it (`Ctrl+C`, then the terminal's bin icon) and start again. Keep one terminal for `cds watch` and use a second one for everything else.

### Sample data (CSV)

- CAP loads `.csv` files from `db/data/` into the database every time it starts. The file name must be `<namespace>-<Entity>.csv`, e.g. `db/data/bookshop-Books.csv`.
- `cds add data` creates the file with just the header row (the column names).
- Leave out the `ID` column with `cuid`, and CAP makes up a new ID on every start. Fine for now, but rows that other rows point to (via associations) need fixed IDs.
- Leave out `createdAt` and the other `managed` columns, and CAP fills them in.

---

## 3. ABAP Cloud vs classic ABAP

ABAP has two "modes", and job ads usually ask for both.

- **ABAP Cloud**: the modern, restricted style. Only SAP's *released* APIs, no SAP GUI screens. RAP lives here. It's the only style allowed in SAP's cloud ABAP (the BTP ABAP environment).
- **Classic ABAP**: everything else. SAP GUI transactions, ALV reports, Smart Forms, user exits, most BAPIs. Still all over real S/4HANA systems (on-premise).

Example from a different app (a flight booking system):

| Task | Classic ABAP | ABAP Cloud |
| --- | --- | --- |
| Show a list of flights | ALV report (`CL_SALV_TABLE`) in SAP GUI | RAP service + Fiori elements |
| Let another system book a flight | BAPI (remote-enabled function module) | OData service |
| Let a customer change the price rule | BAdI or user exit | Released BAdI (cloud-ready extension point) |

The terms:

- **BAPI**: a standard, remote-callable function module that SAP promises to keep stable. It reports errors in a `RETURN` table instead of crashing.
- **BAdI**: a hook where SAP code says "if someone has plugged in their own logic here, run it". You extend SAP without changing SAP's code.
- **User exit**: the older version of a BAdI (a fixed spot where SAP calls custom code).
- **ALV**: SAP's standard table display (sort, filter, export to Excel for free).
- **Smart Forms / Adobe Forms**: SAP's tools for printable documents (invoices, delivery notes).
- **IDoc**: a standard "envelope" format for sending business documents between systems.
- **ATC**: ABAP Test Cockpit, the automatic code checker used in code reviews.

---

## 4. Gotchas

- **File encoding (UTF-8 vs UTF-16).** Encoding is how the characters are stored as bytes. Use **UTF-8** for code and Markdown. UTF-16 puts an extra empty byte after every letter, so GitHub and other tools can show the file as gibberish or as "binary". Files made with some Windows tools (e.g. PowerShell's `echo "hi" > notes.md` in Windows PowerShell 5.1) come out as UTF-16. To check or fix it in VS Code, look at the encoding shown in the bottom status bar (e.g. `UTF-16 LE`), click it, choose **Save with Encoding**, then **UTF-8**.

---

## Glossary

| Word | Meaning |
| --- | --- |
| `cds` | CAP's command-line tool (from the `@sap/cds-dk` package) |
| Entity | One kind of record in the data model, like a table (e.g. `Runs`) |
| Service | The list of entities the app exposes through its API |
