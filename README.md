# Lone Star Tan — Month-End Inventory Adjustment Form (web)

A structured web replacement for the 6-page PDF "Month End Inventory Adjustment
Form." Stores enter only the SKUs that are off; the form outputs clean structured
data (JSON/CSV) so adjustments can be aggregated and bulk-applied to SunLync
instead of being re-keyed ~600 times a month by hand.

## Live demo

**https://brycehildringadvisors.github.io/lst-inventory-adjustment-form/**

Hosted on GitHub Pages from the `main` branch (repo:
`brycehildringadvisors/lst-inventory-adjustment-form`). To update the live site,
commit and `git push origin main` — Pages rebuilds automatically in ~1 minute.

## Run it

No build step, no server, no dependencies. Just open **`index.html`** in any
modern browser (double-click it, or host the folder on SharePoint / any static
host). Everything runs client-side.

```
index.html     markup / layout
styles.css     styling
app.js         all form logic (in-memory state only — no localStorage)
admin.html     Catalog Manager — CSV upload for products + stores
admin.js       CSV parsing, diff preview, catalog.js generation
catalog.js     GENERATED product catalog + store list (see Catalog Manager)
```

## What it does

- **Searchable product picker** over the 239-SKU catalog. Type to filter, arrow
  keys + Enter to add a row. Adding a product already on the form just jumps to
  the existing row (no duplicates).
- **Signed adjustment** input (counted minus system). The form shows `in`/`out`
  next to the number and excludes blank/zero rows from the payload.
- **Notation dropdown** — Damage, Stolen, Expired, Missold, Lost, Transferred,
  Other — captured as structured values so the downstream step can pick the
  SunLync transaction type automatically.
- **Conditional transfer fields** (From / To) appear and become required only
  when Notation = Transferred.
- **Write-in rows** for products not yet in the catalog.
- **Validation** — header fields required; each row needs a non-zero adjustment
  and a notation; transfer rows need From/To.
- **Late flag** — a date after the 25th is flagged on the form and in the export.
- **Outputs** — a clean readable summary (Review & Submit), plus **Download JSON**,
  **Download CSV**, **Copy summary**, and **Open email draft** (`mailto:` with the
  summary prefilled; attach the JSON/CSV).

## Maintaining the catalog — the Catalog Manager

Open **`admin.html`** (linked from the form's footer as "Manage catalog"). No code
editing required.

1. Upload a CSV of products, stores, or both. Whichever you skip keeps its current
   list.
2. Check the preview — it reports exactly what would be **added** and **removed**,
   plus any blank rows skipped, duplicates merged, and markets derived.
3. Click **Download catalog.js** and publish that file (commit + push; Pages
   rebuilds in ~1 minute).

**Nothing changes on the live form until the downloaded file is published.** This is
a static site with no database, so the page cannot save on its own — it regenerates
`catalog.js` for you instead of making someone hand-edit an array.

### CSV shapes

**Products** — one per row. An optional header (`product`, `name`, `item`, `sku`,
`description`) is recognised and skipped; extra columns are ignored.

```
product
Abroad
Emerald - DHA Bronzer
L'OBS Optimizing DHA Bronzer
```

**Stores** — either a single column of store codes, or `store` + `market` columns.
The market is what groups the dropdown; with a single column, `AUS`/`BOI`/`SAT`/`SLC`
prefixes are mapped to Austin / Boise / San Antonio / Salt Lake City automatically.

```
store,market
AUS001,Austin
BOI003,Boise
SLC012,Salt Lake City
```

Quoted fields, embedded commas, CRLF, and a UTF-8 BOM are all handled. Accented
names (Crème, Gelée, Minéral, L'obsidienne) survive as long as the CSV is saved as
UTF-8.

**Read the removal count before publishing.** A file that produces "238 to remove"
means the upload replaced the catalog rather than extending it — the preview is
there to catch exactly that.

### Store dropdown

`window.STORE_LIST` in `catalog.js` drives both the **Store Market / Number** field
and the transfer **From**/**To** pickers, so a submission cannot name a store that
does not exist. The seed list holds the 42 stores transcribed from the labor
workbook's roster (AUS ×15, BOI ×7, SAT ×7, SLC ×13) — **confirm it matches the
stores that actually submit adjustments.** If the list is emptied, both controls
fall back to free text so the form keeps working.

## Data model (export)

```jsonc
{
  "employee": "…",
  "storeMarketNumber": "…",
  "date": "2026-06-21",
  "submittedAt": "2026-06-21T15:04:00.000Z",
  "isLate": false,
  "lineCount": 2,
  "lines": [
    {
      "product": "Emerald - DHA Bronzer",
      "adjustment": -3,
      "notation": "Damage",
      "transactionType": "damage",
      "note": "crushed in shipment"
    },
    {
      "product": "Paradise",
      "adjustment": 2,
      "notation": "Transferred",
      "transactionType": "transfer",
      "transferFrom": "Market A - 101",
      "transferTo": "Market A - 102"
    }
  ]
}
```

Only non-blank rows (and write-ins) are included.

### Notation → transaction type mapping (PROPOSED — verify with SunLync)

| Notation | Adjustment | transactionType |
|---|---|---|
| Damage | any | `damage` |
| Transferred | any | `transfer` (carries From/To) |
| any routine reason | `> 0` | `audit in` |
| any routine reason | `< 0` | `audit out` |

This mapping lives in `transactionType()` in `app.js`. **Confirm the exact
SunLync transaction-type names before wiring any automation** (spec §8).

## Open items carried from the spec (§8)

- **SunLync bulk-load feasibility unknown.** The clean export is the prerequisite
  regardless; auto-apply is a follow-on once feasibility is confirmed.
- **Transaction-type list** needs verification against SunLync.
- ~~Store/market list to be supplied~~ — DONE: 42 stores seeded from the labor
  workbook roster and maintainable via the Catalog Manager. Still needs confirming
  against the stores that actually submit adjustments.
- **Notation enforcement** is now required in this form — historically it was
  loose. Flagged as a small process change, not silently imposed.
- **Aggregation / shrink view** across all 38–40 store submissions is a later step;
  the JSON/CSV export is designed to feed it.

## Suggested next step

If a shared backend is available, replace the `mailto:` + manual-attach flow with
a direct POST of the JSON to a collection endpoint, then build the cross-store
roll-up (by store / product / reason) on top of the collected submissions.
