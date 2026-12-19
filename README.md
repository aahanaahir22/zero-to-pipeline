# Zero to Pipeline

**Aahana Ahir · India → Dubai, UAE · October 2026**

I sold a custom B2B website for **$800** eight days after starting the campaign. Then I spent about a month building it and incorporating the customer's changes. This project lets you follow both parts of the engagement and inspect the numbers behind the sale.

**[Play the deal replay](https://zero-to-pipeline-aahana.vercel.app/) · [Read the one-page case study](dist/reports/Zero_to_Pipeline_Case_Study.pdf) · [Explore FreeZone B2B](https://freezoneb2b.vercel.app/)**

[Try the counteroffer simulator](https://zero-to-pipeline-aahana.vercel.app/studio.html#decisions)

**Would you take $600 for an $800 build?** In this hypothetical exercise, 40 hours at $12 leave $120 gross profit on the discounted offer. Add eight revision hours and only $24 remains. Compare a smaller scope, a change order and milestone payments. These are practice decisions, separate from the reported Dubai sale.

The 15-slide recruiter deck includes six shorter tours. The kit includes 12 editable Word worksheets alongside the original 18 resources. Regenerate those additions with `python scripts/worksheets.py` using python-docx after building the original kit.

Run `python analytics/check.py` for a synthetic SQLite example that reconciles two payments against multiple meetings without duplicating revenue. The SQL returns one row per opportunity. Dates use ISO calendar days, amounts use cents and probabilities use fractions.

[90-second screen walkthrough](https://zero-to-pipeline-aahana.vercel.app/reports/Walkthrough.mp4) · [17-sheet Excel model](dist/reports/Zero_to_Pipeline_Commercial_Intelligence.xlsx) · [Editable PowerPoint](dist/reports/Commercial_Review.pptx) · [Complete document kit](dist/reports/Toolkit.zip)

Open Executive Summary in Excel. Compare the $800 reported engagement with the monthly assumptions on Revenue Forecast. In Pricing and Negotiation, edit the hours on the discounted offer to see when the remaining gross profit runs out. On Sales Pipeline, enter Open, a value and a percentage probability to update the weighted total. The workbook uses twelve planning rows per register.

Rebuild the deck and workbook with `node scripts/commercial.mjs scripts/chapters.json` using @oai/artifact-tool. The silent walkthrough shows captured screens from the public demo.

## Three ways to explore the sale

[Story and replay](https://zero-to-pipeline-aahana.vercel.app/) · [Ten-slide recruiter presentation](https://zero-to-pipeline-aahana.vercel.app/studio.html#brief) · [Strategy workbench](https://zero-to-pipeline-aahana.vercel.app/studio.html#accounts) · [30 sales resources](https://zero-to-pipeline-aahana.vercel.app/studio.html#kit)

In three minutes, open the presentation and use the arrow keys to review the sale. Compare $800 of owner-reported revenue with the separate illustrative forecast. In Prospects, enter the sandbox and create a test account. Move it from Discovery to Proposal and inspect the recorded date.

## The conversation that shaped the sale

The customer knew how he wanted his B2B business to work. He needed someone to translate that idea into a website. During discovery, I asked him to walk me through the business model and the scope he had in mind. That gave us a shared starting point for what I would build.

| Milestone | What happened |
| --- | --- |
| October 2 | I began the campaign and used LinkedIn for outreach. |
| October 10 | The Dubai customer and I agreed on the website engagement. |
| Following month | I built FreeZone B2B, incorporated requested changes and upgrades, and delivered the site. |

The eight days measure elapsed time to agreement. Delivery took a separate month.

## Read the numbers

| Campaign measure | Reported total | Per 250 outreach proposals |
| --- | ---: | ---: |
| Unique LinkedIn outreach proposals | 250 | — |
| Positive replies | 55 | 22% |
| Discovery meetings | 45 | 18% |
| Paying customers | 1 | 0.4% |
| Paid revenue | $800 | $3.20 per proposal |

**Why does the replay show 100 dots?** Each dot represents one person in the initial research pool. The overlap with the 250 outreach proposals is unknown. I keep those totals separate. Outreach proposals were initial pitches, and the number of formal price quotes is unknown.

These are my reported totals. The repository includes one anonymized customer record and omits private conversations and payment documents. The ratios describe activity volume. For example, 45 meetings divided by 250 pitches gives 18 meetings per 100 pitches. Without linked records, I cannot say how many different people attended or which message worked best.

**What I would measure next.** I would link each pitch to a prospect ID, record first meetings separately from follow-ups, and capture a reason when an opportunity ends. That would let me investigate where deals stalled before changing the pitch.

## Take a two-minute tour

1. **[Replay the deal](https://zero-to-pipeline-aahana.vercel.app/#overview)** and select Discover to see how the customer's business knowledge shaped the offer. Use the arrow keys while a replay control has focus.
2. **[Inspect the analytics](https://zero-to-pipeline-aahana.vercel.app/#analytics)** and compare campaign totals with individual CRM records. A fresh activity log starts empty.
3. **[Try the pipeline](https://zero-to-pipeline-aahana.vercel.app/#pipeline)** in Open workspace. Add a fictional prospect, move it through discovery and return to reader mode. The published case stays unchanged.
4. **[Open the report library](https://zero-to-pipeline-aahana.vercel.app/#resources)** for CSV templates, outreach drafts and discovery worksheets. The drafts are reusable examples.

## Under the hood

```mermaid
flowchart LR
  A[Anonymized campaign] --> B[Reader mode]
  A --> C[Initial workspace]
  C --> D[Local CRM]
  D --> E[CSV and JSON exports]
  D --> F[Local analytics]
  D --> G[IndexedDB attachments]
```

| File | Responsibility |
| --- | --- |
| [core.js](dist/core.js) | Campaign baseline, qualification scoring, validation, CSV parsing and merging by stable ID |
| [app.js](dist/app.js) | Hash routes, replay controls, account editing, activity reports and browser storage |
| [replay.css](dist/replay.css) | Typography, scene transitions, mobile layouts and reduced motion |
| [tests](tests) | Domain regression tests and browser-independent route rendering checks |
| [PDF generator](scripts/build_case_study.py) | Rebuilds the one-page brief with the bundled fonts using Python and ReportLab |

The lead score adds four 0–5 ratings for fit, need, access and urgency, then multiplies by five. Missing ratings leave the account unscored. Paid amounts require a won opportunity.

### Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000). The site needs no build step, API keys or runtime package installation. Run the checks with Node.js 22.

```sh
node tests/core.test.cjs
node tests/render.test.cjs
```

The checks cover scoring, invalid payments, duplicate IDs, CSV round trips, replay scenes and isolation between reader and workspace views. They use a mock document for rendering and do not measure browser performance.

### Deployment and data boundaries

Serve **dist/** as the static output directory. The Vercel configuration is included at the repository root. Browser data belongs to the current origin and profile. Moving between localhost and Vercel starts a separate workspace. Export a JSON backup before clearing storage. Save attachments separately because the backup contains only their metadata.

Anyone using the same browser profile can open the workspace. Use fictional or redacted records in demos. Keep client files and exported backups out of Git. Font licenses are included in [assets/fonts](dist/assets/fonts).

## Strategy workbench reference

The static studio uses sales.js for arithmetic and record rules, studio.js for presentation and accounts, and labs.js for experiments, planning and rehearsal. Its localStorage key is ztp.studio.1. Working prospects and the sandbox are separate arrays. The original seven-stage CRM remains available independently. CSV moves flat prospect fields only. Views, notes in stage history and scoring settings stay in browser storage. Use anonymized working data on shared devices.

| Field | Interpretation |
| --- | --- |
| Company and Market | Trimmed case-insensitive duplicate key |
| Fit, Need, Access, Potential, Urgency | Ratings from 0 to 100, weighted 25/25/15/20/15 by default. Blank ratings contribute zero |
| Value and Probability | USD and percentage. Weighted forecast sums their products divided by 100 for open records |
| FollowUp and Stage | Local calendar reminder and current commercial stage |
| Framework and Evidence | Selected qualification guide and user notes |
| Campaign 02 | User-entered future activity. B minus A compares response and meeting percentages descriptively |

At 250 monthly pitches × 22% replies × 2% closes × $800 the forecast is $880 before costs. Adjust capacity and enter costs to explore feasibility. This scenario is independent of the historical result. Practice paths are fictional. No automated sending. The public sandbox remains browser-local; private records use the separate authenticated service.

Run `node tests/sales.test.cjs` alongside the original tests. Regenerate the editable guides with Python ReportLab using `python scripts/kit.py` and the four workbooks with `node scripts/kit.mjs` in an environment with @oai/artifact-tool. Deploy dist as the static output directory.

## Experiment decision lab and private workspace

- [Account-level experiment lab](https://zero-to-pipeline-aahana.vercel.app/experiment.html): paste or import a de-identified account ledger. The clearly labelled practice example illustrates an observed meeting-rate lift with insufficient sample. The lab computes Wilson/Newcombe intervals, planned sample size, maturity and assignment checks; the downloadable memo records the decision and caveats. No campaign was run by the tool.
- [Private owner sign-in](https://zero-to-pipeline-aahana.vercel.app/owner.html): separate server-authorized single-owner workspace. The public recruiter sandbox does not call its API. Do not enter private information into the old browser-local sandbox.
- Public delivery snapshot: the FreeZone B2B public homepage was captured on 19 December 2026. It corroborates an accessible deliverable, not revenue or customer satisfaction.

### Database and security architecture

Static recruiter experience → browser-local practice sandbox (no private API).
Private owner page → same-origin HTTPS Vercel function → isolated Lakebase Postgres database. The schema is in `db/001_owner.sql`. Store only the high-entropy owner's SHA-256 access-key digest in a sensitive `ZTP_OWNER_KEY_HASH` server environment variable, and set `ZTP_DATABASE_URL` as a sensitive server environment variable. Use a fresh 32-byte random key; never commit or distribute it publicly. Apply the migration in a dedicated empty database. The owner key is not a general-purpose password, and there is no self-service registration, multi-user permissions or MFA.

Sessions have an eight-hour expiry, a random revocable token stored hashed in the database, and a Secure, HttpOnly, SameSite=Strict host cookie. Writes require the same origin. Sign-in failures are throttled by an IP-derived bucket. Private replies are no-store and noindex. Record updates require the last observed version: a stale device receives HTTP 409. Data validation rejects malformed IDs, duplicate IDs, invalid probabilities, unknown stages and orphan activity links. Archived accounts remain recoverable. Files are private, limited to 1 MiB and 100 documents; download as an attachment. Private file metadata and contents are not included in a records-only JSON backup. Use only redacted evidence, and follow applicable privacy/retention requirements.

Migration: export JSON from the previous local workspace, then sign in and use Restore / import JSON. The importer preserves the supported account fields and assigns new IDs for legacy accounts; verify the preview and archive the original backup. Legacy activities and IndexedDB files need to be exported/re-entered individually; the public practice dataset must not be mistaken for private commercial records. Importing a native private JSON backup replaces private CRM records only; files stay separate. No data is copied automatically.

Local static experience: `python3 -m http.server 8000 --directory dist`. Private API: deploy from repo root with the supplied Vercel output-directory configuration, install dependencies, and set the above server-only environment variables. Run `node --test tests/*.test.cjs` and `python analytics/check.py`. For single-owner key rotation, change the sensitive digest in the deployment environment, redeploy and clear prior session tokens under explicit operator authorization. A full independent security review has not been performed.

The historical sale remains owner-reported. The repository does not contain private outreach, customer identity, payment records or original meeting documentation.
