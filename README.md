# TripSplit

TripSplit is a local-first travel expense splitter. Create trips, record shared expenses and loans, and record full or partial repayments in multiple currencies. There is no account or server-side sync.

## Run

Serve this directory with any static web server, for example:

```sh
python3 -m http.server 8000
# Open http://localhost:8000/
```

The app also works without a network connection once the files are local. `index.html`, `css/` and `js/` are the canonical source. The old `travel-expense-splitter (finalclaude2).html` filename redirects to `index.html`; keep the files together. To create an optional self-contained HTML file, run `npm run build` and distribute `dist/tripsplit.html`. Use the same site URL consistently: browsers keep IndexedDB separately for different origins (and file URLs may have browser-specific storage behavior).

## Your data and backups

All trips live in this browser's IndexedDB, on this device and origin. Clearing site data, switching browser/profile/device, or using private browsing can remove or isolate it. Download a JSON backup regularly via **Backup → Download Backup** (or copy the backup text). JSON is the full-fidelity backup, including trips, rates and currency settings. Restore validates the complete file and asks for confirmation before atomically **replacing every current trip**. Keep an independent copy of the old backup. If another tab changes a trip, stale saves, deletes and restores are rejected; reload before trying again. JSON downloads read the latest saved data. Existing unversioned TripSplit JSON backups and the original IndexedDB database are supported; malformed records, missing exchange rates, or broken member references must be repaired before a backup can be restored rather than silently changed.

Excel export is a report and interchange format, **not a complete backup**. Exports include original amounts, currencies, rates, transaction IDs, custom split weights, loans and payments. Excel import reviews Expenses, Lending and completed Settlement rows against the selected trip, maps unknown/ambiguous member names explicitly, skips matching transaction IDs, lets you choose possible duplicates without IDs, and shows invalid rows and settlement balance changes before confirmation. It uses the destination trip's current rates, not the rates in the spreadsheet. Rates, members, settings and other trips are not imported. Older Excel exports may not contain custom split weights or the original currency of a settlement; such rows cannot be reconstructed reliably and must be recovered from JSON. Import only files you trust.

## AD and Bikram Sambat dates

Use the **AD / BS** calendar selector in the top bar or beside any date field. It applies throughout the app and is remembered on this device. In BS mode, tap the date field to open a month calendar; use the month/year controls or arrows, then choose a day. This is available for trip dates, expenses, loans and settlements. Browsing months does not change a date until you choose a day. Existing dates outside the supported BS range remain visible and editable in AD, rather than being changed or discarded.

Conversion uses the attached `bs_calendar_2000_2099.json` dataset (embedded in `js/bs-calendar-data.js`) with its 2000-01-01 BS = 1943-04-14 AD anchor. It covers **2000–2099 BS** (1943-04-14 to 2043-04-13 AD). The supplied dataset identifies 2084 as a corroborated projection and 2085–2099 as projections, not officially ratified calendars; verify future dates when official calendars are published. The dataset includes its source and confidence metadata. Date conversion uses calendar days, independent of time zone.

Dates are stored and exchanged as AD ISO dates regardless of the display setting, preserving compatibility with existing IndexedDB data, JSON backups, and Excel import/export. Excel dates are therefore AD, including when BS is selected in the app.

## Currency and settlement behavior

The app ships a fixed rate snapshot labeled **NRB 2026-06-26**, not live exchange rates. Check and edit rates for your trip. Each trip has one rate per currency, so changing a rate **recalculates historical expenses, loans, payments and outstanding balances**. Disable a currency to hide it while preserving the rate for existing transactions; currencies used in records cannot be deleted. Amounts and allocations are rounded to base-currency minor units with deterministic remainders. New inputs must be positive, within the original currency's precision, and large enough to have a base-currency value. Zero/fractional amounts from legacy backups remain readable.

Balance summaries include expenses, loans and recorded payments; the spending total and expense breakdown exclude loans and payments. Suggested payments net all participants' balances. Overpayments are rejected. To correct a recorded settlement, delete it from the transaction list and record it again. Member removal cannot redistribute loans or repayments to unrelated members.

## Development and tests

Requires Node.js 22 or newer. No build is needed to run the site.

```sh
npm ci
npm test                         # ledger, dates, storage, backup, Excel regression tests
npm run build                    # optional standalone distribution under dist/
CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

The browser smoke test starts its own loopback-only server and exercises IndexedDB persistence, expense editing, settlement, backup and Excel. `js/bs-calendar.js` converts calendar dates, `js/date-picker.js` provides the UI, `js/ledger.js` contains monetary logic, `js/data.js` validates external data, `js/storage.js` handles atomic IndexedDB operations, `js/workbook.js` handles spreadsheets, and `js/views.js` / `js/app.js` implement the interface.

## Spreadsheet dependency

The browser bundle in `vendor/sheetjs/` is SheetJS CE 0.20.3, pinned from the `@e965/xlsx` npm republisher. The vendored Apache-2.0 license is included there. The previous 0.18.5 bundle was affected by [CVE-2023-30533](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6) and [CVE-2024-22363](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9). No CDN is required.
