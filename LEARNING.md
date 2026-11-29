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
- **In-memory database:** with `@cap-js/sqlite` and no database settings, development uses SQLite *in memory* (`url: ':memory:'` in the log). It starts empty on every start, CAP loads the CSV files into it, and everything is gone when the server stops. Good for tests: every run starts from the same data.
- **`cds watch` vs `npm start`:** both start the server on port 4004 and load the CSV data. `cds watch` also restarts on every save, so it's for coding. `npm start` (the `cds-serve` command from `@sap/cds`) starts it once, and it works without the global `cds` tool installed, so it's the one to use in tests and CI.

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

## 4. Testing with Playwright

- **Playwright** is a test tool from Microsoft. It can drive a real browser (click, type, check what's on screen) *and* send plain HTTP requests to an API. Same tool, same test runner for both.
- **API test vs UI test:** an API test calls the server directly (`GET /odata/v4/catalog/Books`) and checks the answer. A UI test opens the page in a browser and clicks around like a user. API tests are faster and break less often, so most checks belong there. Keep UI tests for the main user journeys.
- **The building blocks:** `test('a customer can search for a book', async ({ page }) => { ... })` is one test. `expect(...)` is the check; if it's false, the test fails there. `{ page }` and `{ request }` are **fixtures**: things Playwright hands the test ready to use (a browser tab, an HTTP client) and cleans up afterwards.
- **`await` on every step:** each step talks to a browser or server, so it takes time. Forgetting `await` is the most common beginner bug: the test races ahead and checks too early.
- **Locators** find things the way a person would: `page.getByRole('button', { name: 'Search' })`, `getByLabel('Email')`, `getByText('Saved')`. Don't rely on generated IDs. Fiori's change between versions.
- **Auto-waiting:** Playwright waits for an element to appear and be clickable before acting, so no "sleep 2 seconds" lines. This is a big reason tests stay reliable (not *flaky*).
- **Trace:** a recording of every step of a test (screenshots, network calls). Open it to see why a test failed, especially in CI.
- **Playwright vs Appium:** Playwright tests web pages, and can imitate a phone-sized screen. Appium tests real native iOS and Android apps.
- **Sending data (POST):** `request.post('/api/books', { data: { title: 'Dune', price: 25 } })`. The second argument is an object, and `data` is what gets sent. Playwright turns it into JSON for me.
- **HTTP status codes worth knowing:** `200` OK (here's what you asked for), `201` Created (saved it), `400` Bad Request (your data is wrong), `404` Not Found (wrong address), `500` Internal Server Error (the server itself broke). `response.status()` gives the number.
- **Make a test fail for the right reason.** To check "bad data is refused", expect exactly `400` with `expect(response.status()).toBe(400)`, not just "not OK". A `404` (typo in the path) or a `500` (crash) would also be "not OK", and the test would pass while checking nothing. Send otherwise-valid data with only the one bad field, so there's only one reason it could be refused.
- **Dates travel as text.** JSON has only text, numbers, true/false, lists, objects and null, with no date type. So an API sends a date as a string in ISO format, `"YYYY-MM-DD"` (e.g. `{ "publishedOn": "2026-03-14" }`). The CDS type (`Date`) decides what the *server* accepts and stores: CAP reads the text, checks that it's a real date, and saves it as one. Sending a number like `5` gets rejected as an invalid date.
- **Red for the right reason.** Read the failure message, not just "failed". `Expected: 400, Received: 201` proves the server *saved* the bad data, so the test really checks the rule. A failure for some other reason (a bad date, a typo in the URL) proves nothing.
- **`@assert.range` (CAP input validation):** one annotation in the data model, e.g. `price : Decimal(7, 2) @assert.range: [0, 1000];`. `[min, max]` includes both ends, `(0)` excludes 0, and `_` means no limit. A value outside the range is rejected with **400**, error code `ASSERT_RANGE`, and the field name as `target`. Keep the type's size, e.g. `(7, 2)`, when adding the annotation.
- **The server log is evidence too.** Playwright prints the app's output with a `[WebServer]` prefix. It showed `400 - [Enter a value between 1 and 100.] code: 'ASSERT_RANGE'`, proving *why* the request was refused, not just that it was.
- **Boundary value analysis:** bugs hide at the edges of a rule, so test the values on and just past each boundary. For "1 to 100": 0.99 ✗, 1 ✓, 100 ✓, 100.01 ✗. A test far outside the range (−1) only proves "negative is rejected": it still passed when the rule was wrongly widened to `[0, 1000]`. The boundary tests are the ones that caught it, and later caught a real typo (`[0, 100]`) before commit.
- **Prove a passing test can fail:** temporarily break the rule (e.g. widen the range), predict which tests should go red, run, then put it back. If nothing goes red, the tests check nothing.
- **Flaky tests:** a test that passes or fails *without the code changing* (it failed once, then passed with nothing changed). A common cause: tests sharing data while running at the same time (`fullyParallel: true`). One test briefly creates a record, and another test that counts every record sees it, or doesn't, depending on timing. Re-running until it passes hides the bug instead of fixing it.
- **Clean up what a test creates** (POST, then DELETE by ID, e.g. `` request.delete(`/api/books(${book.ID})`) ``, which returns **204** No Content). That helps, but it isn't enough on its own while tests run in parallel.
- **Check only what the test owns.** Instead of "exactly 5 records in the whole table", check "the 5 sample records are there": `expect(titles).toEqual(expect.arrayContaining(['Dune', 'Emma']))` passes however many other records exist, and in any order.
- **`.map` with an arrow function:** `books.map((book) => book.title)` means "for each book, give back its title", and makes a new list. `(book)` names each item, and `=>` means "gives back".
- **Typing JSON (JavaScript Object Notation) replies:** `await response.json()` is `any` (unknown), so TypeScript complains "Parameter 'book' implicitly has an 'any' type". Describe just the fields you use: `(book: { title: string }) => book.title`. Then a typo like `book.titel` is underlined in red *before* running, instead of silently giving `undefined`.
- **Test-first (red, green):** write the test before the code. Run it and watch it fail (red), so you know it really checks something. Then write the code until it passes (green).

### CI (Continuous Integration) with GitHub Actions

- **Why:** tests only protect you if they run. CI runs them on every push, on a fresh, empty computer, so nothing depends on remembering, and "works on my machine" leftovers can't hide bugs.
- **Where:** GitHub only looks in `.github/workflows/`. Any `.yml` file there is a workflow.
- **The shape:** `on:` (when to run) → `jobs:` → a job with `runs-on:` (which machine) → `steps:` (top to bottom). `- uses:` is a ready-made step (e.g. `actions/checkout`, `actions/setup-node`); `- run:` types a command in the terminal.
- **The fresh machine starts empty**, so the steps rebuild everything: get the code, install Node, `npm ci` (installs exactly what's in `package-lock.json`, so the lock file must be committed), install the browser, run the tests.
- **YAML (YAML Ain't Markup Language) indentation is the structure.** Spaces only, never tabs. Steps' dashes all line up in one column; a step's settings (`with:`) start under the first letter after the dash and its space. A line that slips left belongs to the wrong thing, or the file won't parse. Check the column with VS Code's **Ln/Col** display in the bottom-right.
- **Templates page:** if the Actions tab shows "Get started with GitHub Actions", GitHub can't see a workflow. Usually the file isn't committed and pushed yet. Don't click Configure: that creates a second workflow.

### Setting it up

- **`npm init playwright@latest`** adds Playwright to an existing Node project. It asks:
  - TypeScript or JavaScript (TypeScript runs as-is, with no build step)
  - the tests folder name (`tests` by default, `e2e` if `tests` already exists)
  - whether to add a GitHub Actions workflow
  - whether to download the browsers (Chromium, Firefox, WebKit)
- It creates `playwright.config.ts` (the settings), an example test, and adds `@playwright/test` to `devDependencies` in `package.json`.
- Supported Node versions (Nov 2026): 22, 24 or 26.

### Running tests

- `npx playwright test` runs every test.
- `npx playwright test --project=chromium` runs them in one browser only.
- `npx playwright test e2e/books.spec.ts` runs one file.
- `npx playwright test --ui` opens UI mode: a window to pick tests, run them and watch each step.
- `npx playwright show-report` opens the HTML report of the last run.

### Config ideas

- **`baseURL`** (under `use`) is the start of every URL, so a test can say `request.get('/odata/v4/catalog/Books')` instead of the full address.
- **`webServer`** tells Playwright how to start the app before the tests (`command`) and which URL to wait for (`url`). With `reuseExistingServer: !process.env.CI`, it uses a server that's already running on my PC, but always starts a fresh one in CI.
- **Gotcha: the ports must match.** `webServer.url` only tells Playwright *where to wait*. It doesn't change the port the app uses. If the app starts on 8080 but `url` says 8081, Playwright waits forever (then times out), and if 8080 is already taken the app crashes with `EADDRINUSE` ("Process from config.webServer exited early"). Keep `baseURL`, `webServer.url` and the app's real port the same. To move the app to another port, tell the *app* too, e.g. `env: { PORT: '8081' }` in `webServer`.
- **Debugging the web server:** `DEBUG=pw:webserver npx playwright test` (in Git Bash) prints each check Playwright makes, so you can see which URL it's waiting on.

---

## 5. JavaScript functions refresher

Come back to this when a line like `test("...", async ({ page }) => { ... })` looks like a wall of brackets.

- **A function** is a named recipe: it takes inputs (*parameters*) and can give back a result with `return`.

  ```ts
  function addTip(bill, percent) {
    return bill + bill * percent / 100;
  }
  addTip(50, 10); // 55
  ```

- **Arrow function:** a shorter way to write the same thing. `=>` means "takes these, does this".

  ```ts
  const addTip = (bill, percent) => bill + bill * percent / 100;
  ```

- **Passing a function into a function (a *callback*):** functions can be handed around like any other value. The receiver decides *when* to run it.

  ```ts
  setTimeout(() => console.log("Tea's ready"), 3000); // runs my function after 3 seconds
  ```

  `test("name", async () => { ... })` works the same way: I hand Playwright a name and a function, and Playwright runs the function when it's that test's turn.

- **Pulling items out of an object (*destructuring*):** `{ name }` in the parameter list means "I'm given an object, give me just its `name`".

  ```ts
  const greet = ({ name }) => `Kia ora ${name}`;
  greet({ name: "Aroha", age: 30 }); // "Kia ora Aroha"
  ```

  In a Playwright test, `async ({ request }) =>` means: Playwright passes an object full of fixtures (`page`, `request`, ...) and I take out only the one I need.

- **`async` and `await`:** some work takes time (a network call, a browser click). `await` means "wait for this to finish before the next line". `await` only works inside a function marked `async`.

  ```ts
  const loadWeather = async () => {
    const response = await fetch("https://example.com/weather");
    const data = await response.json();
    return data.temperature;
  };
  ```

- **Two things with the same name:** the closest one wins. A parameter called `request` hides an imported `request`, so importing it as well does nothing and only confuses readers.

---

## 6. Gotchas

- **File encoding (UTF-8 vs UTF-16).** Encoding is how the characters are stored as bytes. Use **UTF-8** for code and Markdown. UTF-16 puts an extra empty byte after every letter, so GitHub and other tools can show the file as gibberish or as "binary". Files made with some Windows tools (e.g. PowerShell's `echo "hi" > notes.md` in Windows PowerShell 5.1) come out as UTF-16. To check or fix it in VS Code, look at the encoding shown in the bottom status bar (e.g. `UTF-16 LE`), click it, choose **Save with Encoding**, then **UTF-8**.

---

## 7. Fiori elements annotations

- **Fiori elements builds the screens from annotations.** I don't write HTML: annotations say *what* to show (which columns, which labels), and Fiori decides *how*. The data model stays in `db/`, the service in `srv/`, and UI hints in `app/`.
- **Fiori preview:** `cds watch` → <http://localhost:4004> → *Fiori preview* next to an entity. It's for development only: switched off automatically in production.
- **Loading the files:** `app/services.cds` pulls in each app's annotations, e.g. `using from './books/annotations';`. The annotations file starts with `using CatalogService from '../../srv/catalog-service';` (`../../` = up two folders).
- **Two shapes of `annotate`:**
  - `annotate CatalogService.Books with @( UI.LineItem: [ {Value: title}, {Value: price} ] );` annotates the **entity**: here, the table's columns, in order.
  - `annotate CatalogService.Books with { title @title: 'Book title'; price @title: 'Price (NZD)'; };` annotates **fields**: here, labels used everywhere (columns, filters, forms).
- **Syntax gotchas:** an annotation needs a colon before its value (`UI.LineItem: [`, not `UI.LineItem [`). Text uses **single quotes** (`'Date'`); double quotes mean a name. Fix the **first** compiler error first: later ones are often knock-on effects.
- **Put units in labels** (`'Distance (km)'`) when the column shows plain numbers.
- **Check without the browser:** `npx cds compile app/services.cds --to edmx` shows the compiled annotations (`@title` becomes `Common.Label`) and any errors.

---

## Glossary

| Word | Meaning |
| --- | --- |
| `cds` | CAP's command-line tool (from the `@sap/cds-dk` package) |
| Entity | One kind of record in the data model, like a table (e.g. `Runs`) |
| Service | The list of entities the app exposes through its API |
