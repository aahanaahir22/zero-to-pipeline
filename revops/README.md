# Revenue Intelligence — shared commercial training contract

Version commercial-training-v1; fixed snapshot 2026-12-15. All 60 accounts, 60 leads and 42 opportunities are artificial with PRACTICE- IDs. These are not the 250 source-linked Campaign 02 organizations or the FreeZone case. No messages, ads, CRM writes or customer adoption are represented by this shared dataset. A separate synthetic native HubSpot QA exercise is documented below.

Browser filters are constrained to compatible dimensions; monthly target comparisons require a month and no rep, source, industry or stage filter. Overdue forecast is shown separately. Stage probabilities are illustrative. Lead conversion uses the account cohort (not the stage-filtered opportunity set). Booked opportunity amounts are not cash receipts. Source costs and attributed earned revenue are absent, so customer acquisition cost and ROAS are not asserted.

## Reproduce
Run python revops/generate.py and python revops/reconcile.py with Pandas installed. Compare the generated JSON to dist/revops/commercial.json and the expected metrics to dist/revops/reconciliation.json. Run node --test tests/revops.test.cjs tests/salesforce.test.cjs. For a disposable PostgreSQL database, run psql -v ON_ERROR_STOP=1 using revops/sql/001_schema.sql, load.sql and check.sql. The isolated schema must not be applied to an existing production database without reviewed migration approval. GitHub Actions verifies the isolated schema. Read-only provider mapping is designed but not populated by synthetic fixtures; live sync is not claimed.

Newman: start node revops/postman/training-server.cjs and run the training.collection.json with Newman. It exercises a local read-only fixture server, not the production CRM. The separately named crm-read.collection.json requires authorized test credentials and contains read-only requests; do not run against production. No credential values are committed. See [BI authoring kit](bi/README.md). The n8n JSON can be imported into an authorized local community instance; it is manual, inactive, and reads only the public fictional dataset before computing internal follow-up suggestions. The logic is unit-tested independently; external n8n execution is pending.

## Salesforce test access
Existing owner authentication is required. Set sensitive env vars ZTP_SF_INSTANCE_URL (HTTPS my.salesforce.com origin), ZTP_SF_TOKEN, ZTP_SF_ORG_ID (approved org ID) and ZTP_SF_API_VERSION (current supported version). Configure access only for an authorized Developer Edition or sandbox. Test read API first checks the exact org and type, then reads practice-prefixed account, lead, contact and opportunity queries; no fields or IDs returned. No lead conversion or Flow execution is claimed. Use the Salesforce Developer Edition UI to create a clearly prefixed practice lead, convert it with native Salesforce controls, make a test opportunity and run a test Flow only after authorization. Export sanitized receipt from /revops/salesforce.html. If provider scope or org validation fails, no object query runs. User access is currently pending.
HubSpot retains its existing authenticated read-only connector and receipt. A native test deal was created and advanced in the dedicated QA workspace on 29 December 2026. This is separate from the shared fixture and does not establish live connector/API access. Custom properties, account sync and API write authorization remain pending. Do not bypass owner login.

## Tool matrix
| Tool | Current evidence |
|---|---|
| JavaScript | Browser model, filters, scenario forecast, export and tested reconciliation |
| Python/Pandas | Independent dataset and metrics generation |
| PostgreSQL | Isolated schema, constraints, CTE-ready views, window-function query and CI reconciliation; no production migration |
| Postman/Newman | Importable public fixture and read-only provider collections; CI local practice collection execution |
| HubSpot | Native QA CRM deal creation and stage update verified; existing authenticated read-only connector still requires live API verification |
| Salesforce/SOQL | Sandbox-approved read adapter, four object checks and mocked authorization tests; actual org credentials pending |
| n8n | Native manual workflow imported and executed in isolated Docker (n8n 3.7.6); 42 fictional opportunities, 7 internal suggestions, 0 external writes. [CI evidence](https://github.com/aahanaahir22/zero-to-pipeline/actions/runs/52363617745) |
| Power BI | Power Query M, DAX measure definitions, data and five report specifications; actual Desktop report not yet verified |
| Tableau | Data and calculation/report specifications; native workbook and publication pending |
| GA4 / Ads / Looker Studio / Apollo / Power Automate | Not connected; do not list as hands-on completed unless exercised in actual service |
| Excel | Existing commercial workbook retained |
| Google Sheets | Native 4-tab workbook imported, live formulas and 7 KPI outputs reconciled; filters and source-year labels verified. Private workbook not published. No scheduled n8n-to-Sheets sync claimed. |

Official docs: https://developers.hubspot.com/docs/getting-started/account-types ; https://developer.salesforce.com/docs/platform/api-rest/guide/quickstart-dev-org.html ; https://docs.n8n.io/ ; https://learning.postman.com/docs/reference/newman-cli/migrate-to-postman-cli/ .

## Verification record — 29 December 2026

- [Shared commercial training CI](https://github.com/aahanaahir22/zero-to-pipeline/actions/runs/52362754330): native PostgreSQL 16 assertions, Pandas comparison, 6 new Node tests, 4 Newman requests / 6 assertions / 0 failures, desktop and mobile Chromium screenshots.
- [Native n8n](https://github.com/aahanaahir22/zero-to-pipeline/actions/runs/52363617745): manual trigger → read-only public synthetic JSON → validated hygiene results. Pipeline USD 212,500; weighted USD 112,375; seven stale suggestions; zero external writes. The disposable runner does not host a production automation service.
- Native Google Sheets private reporting workbook contains Summary, Opportunities, Leads, Market indicators. Verified in Sheets (not just an exported XLSX): 22 open, 13 fictional won, 7 fictional lost, 65% closed win rate, 70% lead conversion, and the same open/weighted pipeline totals. The external private link is deliberately not published.
- Salesforce native sandbox verification, HubSpot live API verification, native BI files/publishing, GA4, live ad reporting and customer outcomes remain unverified. No unsupported adoption claims.

### Native HubSpot QA evidence — 29 December 2026

- Environment: dedicated **Zero to Pipeline QA** HubSpot test workspace, not customer production data.
- Created one fictional opportunity (`PORTFOLIO PRACTICE ZTP-QA-001 - Synthetic opportunity`), amount USD 15,000, Sales Pipeline, initially Qualified To Buy, test close date 31 December 2026.
- Verified the native saved CRM record displayed the amount and initial stage; then changed its stage to Presentation Scheduled and verified the native CRM record displayed the updated stage. This was an actual CRM UI exercise, not a simulated API response.
- No customer, contact, company association, communications or real revenue is represented; the opportunity is not included in the fixed training dataset. Private CRM record identifiers and credentials are intentionally withheld.
- Evidence scope: native CRM deal creation and stage management verified; project-to-HubSpot read API, synchronization and automated workflows not verified. To reproduce, sign into the dedicated test workspace, create a clearly labeled fictional deal, inspect the saved record and update its stage. To establish API integration separately, authenticate to the project's protected owner console and run its read-only connector receipt. Never use real customer records.
