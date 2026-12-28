# Revenue Intelligence — shared commercial training contract

Version commercial-training-v1; fixed snapshot 2026-12-15. All 60 accounts, 60 leads and 42 opportunities are artificial with PRACTICE- IDs. These are not the 250 source-linked Campaign 02 organizations or the FreeZone case. No messages, ads, CRM writes or customer adoption are represented.

Browser filters are constrained to compatible dimensions; monthly target comparisons require a month and no rep, source, industry or stage filter. Overdue forecast is shown separately. Stage probabilities are illustrative. Lead conversion uses the account cohort (not the stage-filtered opportunity set). Booked opportunity amounts are not cash receipts. Source costs and attributed earned revenue are absent, so customer acquisition cost and ROAS are not asserted.

## Reproduce
Run python revops/generate.py and python revops/reconcile.py with Pandas installed. Compare the generated JSON to dist/revops/commercial.json and the expected metrics to dist/revops/reconciliation.json. Run node --test tests/revops.test.cjs tests/salesforce.test.cjs. For a disposable PostgreSQL database, run psql -v ON_ERROR_STOP=1 using revops/sql/001_schema.sql, load.sql and check.sql. The isolated schema must not be applied to an existing production database without reviewed migration approval. GitHub Actions verifies the isolated schema. Read-only provider mapping is designed but not populated by synthetic fixtures; live sync is not claimed.

Newman: start node revops/postman/training-server.cjs and run the training.collection.json with Newman. It exercises a local read-only fixture server, not the production CRM. The separately named crm-read.collection.json requires authorized test credentials and contains read-only requests; do not run against production. No credential values are committed. See [BI authoring kit](bi/README.md). The n8n JSON can be imported into an authorized local community instance; it is manual, inactive, and reads only the public fictional dataset before computing internal follow-up suggestions. The logic is unit-tested independently; external n8n execution is pending.

## Salesforce test access
Existing owner authentication is required. Set sensitive env vars ZTP_SF_INSTANCE_URL (HTTPS my.salesforce.com origin), ZTP_SF_TOKEN, ZTP_SF_ORG_ID (approved org ID) and ZTP_SF_API_VERSION (current supported version). Configure access only for an authorized Developer Edition or sandbox. Test read API first checks the exact org and type, then reads practice-prefixed account, lead, contact and opportunity queries; no fields or IDs returned. No lead conversion or Flow execution is claimed. Use the Salesforce Developer Edition UI to create a clearly prefixed practice lead, convert it with native Salesforce controls, make a test opportunity and run a test Flow only after authorization. Export sanitized receipt from /revops/salesforce.html. If provider scope or org validation fails, no object query runs. User access is currently pending.
HubSpot retains its existing authenticated read-only connector and receipt. Test-object creation, custom properties, account sync and write authorization are pending. Do not bypass owner login.

## Tool matrix
| Tool | Current evidence |
|---|---|
| JavaScript | Browser model, filters, scenario forecast, export and tested reconciliation |
| Python/Pandas | Independent dataset and metrics generation |
| PostgreSQL | Isolated schema, constraints, CTE-ready views, window-function query and CI reconciliation; no production migration |
| Postman/Newman | Importable public fixture and read-only provider collections; CI local practice collection execution |
| HubSpot | Existing private read connector; live verification independently pending |
| Salesforce/SOQL | Sandbox-approved read adapter, four object checks and mocked authorization tests; actual org credentials pending |
| n8n | Importable inactive manual workflow, tested Code-node logic; native runtime not yet executed |
| Power BI | Power Query M, DAX measure definitions, data and five report specifications; actual Desktop report not yet verified |
| Tableau | Data and calculation/report specifications; native workbook and publication pending |
| GA4 / Ads / Looker Studio / Apollo / Power Automate | Not connected; do not list as hands-on completed unless exercised in actual service |
| Excel | Existing commercial workbook retained |
| Google Sheets | Reporting handoff uses the synthetic snapshot; native import evidence tracked separately |

Official docs: https://developers.hubspot.com/docs/getting-started/account-types ; https://developer.salesforce.com/docs/platform/api-rest/guide/quickstart-dev-org.html ; https://docs.n8n.io/ ; https://learning.postman.com/docs/reference/newman-cli/migrate-to-postman-cli/ .
