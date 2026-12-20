# Architecture and verification

```mermaid
flowchart TD
  A["Owner-reported aggregates"] --> B["Public editorial replay"]
  A --> C["Intelligence calculations"]
  D["Non-confidential planning"] --> E["Local CRM and forecast"]
  F["Independent sandbox"] --> E
  G["User-supplied evidence"] --> H["AES-GCM encrypted IndexedDB"]
  J["Synthetic SQL fixture"] --> K["SQLite analysis"]
```

Static, dependency-free browser runtime. Core and Intel are shared pure domain modules. Browser navigation uses hash routes (direct links do not require server rewrite). Assets and downloads are served from dist. The older and new CRM workspaces are separate by design. No third-party analytics, automated email or LinkedIn messaging or paid service is required for the public experience. The separate owner API uses server-authorized PostgreSQL. See README for deployment and security boundaries. The Flight Recorder uses a shared pure commercial model and shared experiment interval implementation; public session records do not reach the private API.

Run the automated suite:
```sh
node tests/core.test.cjs
node tests/render.test.cjs
node tests/sales.test.cjs
node tests/intelligence.test.cjs
python analytics/analyze.py
python -m http.server 8080 --directory dist
```

CI runs the same tests. Workbook and PowerPoint file structure was checked with Python zipfile; spreadsheet formulas were not recalculated in Excel in this upgrade. Automated viewport and Lighthouse scores are not claimed; local Chromium executable was unavailable. Public screenshot of FreeZone is a website-access observation, not proof of payment or the original delivery date.

