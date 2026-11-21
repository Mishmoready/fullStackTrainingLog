# Learning notes

What I've learned building the SAP training log, in plain words, to look back on. My earlier notes (TypeScript, git, `.env`, OAuth, `fetch`) are in the christchurch-run-coach repo's LEARNING.md.

---

## 1. The SAP CAP stack in one picture

```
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

## Glossary

| Word | Meaning |
|---|---|
| `cds` | CAP's command-line tool (from the `@sap/cds-dk` package) |
| Entity | One kind of record in the data model, like a table (e.g. `Runs`) |
| Service | The list of entities the app exposes through its API |
