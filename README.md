# ZERO / PIPELINE
### Real-world customer acquisition · International B2B sales · Commercial intelligence

[![Live project](https://img.shields.io/badge/LIVE-INTERACTIVE%20CASE-dfff42?style=for-the-badge&labelColor=15251d)](https://zero-to-pipeline-aahana.vercel.app/) [![Commercial integrity](https://github.com/aahanaahir22/zero-to-pipeline/actions/workflows/verify.yml/badge.svg)](https://github.com/aahanaahir22/zero-to-pipeline/actions/workflows/verify.yml)

**Aahana Ahir · India → Dubai, UAE · October 2026**

> I took a B2B business concept from LinkedIn outreach through discovery, agreement and website delivery. One paying customer, $800 in reported revenue, eight calendar days to agreement, and approximately one month of implementation.

| **100** | **250** | **55** | **45** | **1** | **$800** |
|---:|---:|---:|---:|---:|---:|
| Researched | Unique pitches | Positive replies | Meetings | Customer | Paid revenue |

All historical figures are owner-reported; original evidence is pending. Research and outreach are separate totals, formal priced quotations are unknown, and meetings may include repeated attendees. [Metric dictionary](docs/DATA_DICTIONARY.md).

## Experience the deal

| Experience | What to inspect |
|---|---|
| [Documentary replay](https://zero-to-pipeline-aahana.vercel.app/) | Five scenes: research → outreach → discovery → close → delivery; 90-second replay and fullscreen |
| [Recruiter presentation](https://zero-to-pipeline-aahana.vercel.app/studio.html#brief) | Three-minute tour, 15 chapters, role-specific paths |
| [Acquisition map](https://zero-to-pipeline-aahana.vercel.app/studio.html#map) | Accurate coordinate plot, India country reference, Dubai destination, optional future markets |
| [Intelligence](https://zero-to-pipeline-aahana.vercel.app/studio.html#intelligence) | Metric denominators, weighted pipeline, stage aging and data coverage |
| [Prospect workspace](https://zero-to-pipeline-aahana.vercel.app/studio.html#accounts) | Non-confidential planning & sandbox, lead scoring, drag-and-drop stages, CSV |
| [Commercial decisions](https://zero-to-pipeline-aahana.vercel.app/studio.html#decisions) | Five hypothetical objections; choose follow-up scope consequences and compare gross margin / peak funding gap |
| [Experiments](https://zero-to-pipeline-aahana.vercel.app/studio.html#experiment) | Wilson intervals, absolute and relative lift, Newcombe difference interval, exportable memo |
| [Discovery](https://zero-to-pipeline-aahana.vercel.app/studio.html#discovery) / [Messaging](https://zero-to-pipeline-aahana.vercel.app/studio.html#message) | SPICED-style questions, editable message versions, export |
| [Revenue model](https://zero-to-pipeline-aahana.vercel.app/studio.html#forecast) / [Campaign 02](https://zero-to-pipeline-aahana.vercel.app/studio.html#campaign) | Capacity constraints, sensitivity, future 30-day targets |
| [Encrypted evidence vault](https://zero-to-pipeline-aahana.vercel.app/studio.html#vault) | Local passphrase-based encryption, backup and restore. No server uploads or public documents. |
| [Sales kit](https://zero-to-pipeline-aahana.vercel.app/studio.html#kit) | Downloadable worksheets, guides, Excel and editable decks |

[View the actual public FreeZone B2B site](https://freezoneb2b.vercel.app/) · [One-page PDF](dist/reports/Zero_to_Pipeline_Case_Study.pdf) · [17-sheet workbook](dist/reports/Zero_to_Pipeline_Commercial_Intelligence.xlsx) · [Editable presentation](dist/reports/Commercial_Review.pptx) · [Download toolkit](dist/reports/Toolkit.zip)

![FreeZone public homepage observed December 19, 2026](dist/assets/freezone-public.jpg)

## Engineering evidence

- [Architecture and verification](docs/ARCHITECTURE.md)
- [Security and limitations](docs/SECURITY.md)
- [SQL and Python reproducibility](analytics/README.md): schema, analytic views, clearly labeled synthetic test data and reconciliation.
- [CI regression suite](.github/workflows/verify.yml)

This is a free, static portfolio and local planning system, not an enterprise multi-user CRM. Sensitive records belong only in the encrypted local vault. Server authentication, cloud sync and server authorization are not implemented. No historical records were fabricated.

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


## Run locally

```sh
python -m http.server 8080 --directory dist
node tests/core.test.cjs
node tests/render.test.cjs
node tests/sales.test.cjs
node tests/intelligence.test.cjs
python analytics/analyze.py
```

Python 3.10+ and Node 18+ are sufficient for the regression suite; the browser app needs no build step or credentials.

## Prior delivery materials

The existing 15-slide deck, Excel model, PDF guides and previous screen walkthrough remain downloadable. The walkthrough shows the earlier interface. New collateral and documentation are in dist/reports and docs. Existing document-generation scripts are retained.
