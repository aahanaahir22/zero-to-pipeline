# Architecture and verification

```mermaid
flowchart TD
  A["Owner-reported aggregates"] --> B["Recruiter overview and legacy replay"]
  A --> C["Intelligence calculations"]
  D["Non-confidential planning"] --> E["Local CRM and forecast"]
  F["Independent sandbox"] --> E
  G["User-supplied evidence"] --> H["AES-GCM encrypted IndexedDB"]
  J["Synthetic SQL fixture"] --> K["SQLite analysis"]
```

Static, dependency-free browser runtime. The recruiter landing page at index.html presents a read-only case, role-specific capability links and a mini simulation powered by Commercial. workbench.html retains the original hash-based application; legacy hashes redirect without changing stored records. Flight and Experiment share the same interval engine; the experiment lab has its own clearly labeled practice datasets. Core and Intel are shared pure domain modules. Browser navigation uses hash routes (direct links do not require server rewrite). Assets and downloads are served from dist. The older and new CRM workspaces are separate by design. No third-party analytics, automated email or LinkedIn messaging or paid service is required for the public experience. The separate owner API uses server-authorized PostgreSQL. See README for deployment and security boundaries. The Flight Recorder uses a shared pure commercial model and shared experiment interval implementation; public session records do not reach the private API.

Run the automated suite:
```sh
node tests/core.test.cjs
node tests/render.test.cjs
node tests/sales.test.cjs
node tests/intelligence.test.cjs
python analytics/analyze.py
python -m http.server 8080 --directory dist
```

CI runs the same tests. Workbook and PowerPoint file structure was checked with Python zipfile; spreadsheet formulas were not recalculated in Excel in this upgrade. The 5.0 release passed local Chromium interaction checks at five viewport widths and targeted automated accessibility checks at 390 and 1440 pixels. No production Lighthouse or field performance score is claimed. See [recruiter release notes](RECRUITER_EXPERIENCE.md). Public screenshot of FreeZone is a website-access observation, not proof of payment or the original delivery date.


## Cinematic public presentation (6.0)

The public homepage uses a Canvas orthographic globe, five chapter-dependent visual scenes and a role-path projection in \`cinema.js\`. This rendering layer consumes the existing reported totals and deterministic practice output; it introduces no new storage, network requests or commercial engine. Resize and intersection observers bound canvas work to visible content; device pixel ratio is capped and the animation scheduler honors pause and reduced-motion preferences. CSS view transitions are progressive enhancement. The Decision Lab exposes the engine's input-output identities in its live X-ray; the Experiment Lab shows computed arm outcomes and inference. Public/private boundaries remain unchanged.
