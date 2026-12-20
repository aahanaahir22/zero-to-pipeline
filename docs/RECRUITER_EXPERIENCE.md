# Recruiter experience 5.0
The public landing page is an editorial case study, not an administrative dashboard. It makes the reported result understandable without a login. Role selection changes the capability map and evidence links, not the historical facts.

## Read in 30 seconds or explore
- Executive result and ownership summary, with data provenance visible.
- Five guided chapters: reported research, interest, discovery, agreement and delivery.
- Model-backed offer comparison; the illustrative values are separate from history.
- Role-specific capability map with direct links and shareable selection.
- Decision Lab: test the $5,000 challenge, opt into a negotiation scenario, inspect the recommendation and model limits, and download the decision record.
- Experiment Lab: three simulated fixtures; confidence interval, planned sample, mature outcomes and assignment checks; no claim of an actual randomized test.
- Executive brief: one-page PDF and print-friendly HTML.
- Legacy documentary, sales toolkit, workbook, presentation and earlier recording are retained. Links to legacy hash routes are redirected to the workbench.

## Verification
Run the Node regression tests and local browser checks:
```sh
node --test tests/*.test.cjs
CHROMIUM_PATH=/path/to/chromium python tests/recruiter-browser.py
CHROMIUM_PATH=/path/to/chromium python tests/flight-browser.py
```

The recruiter browser test exercises 320, 390, 768, 1440 and 1920 pixel viewports, role deep links, chapter buttons, simulated offer comparison, challenge route, three experiment results and legacy routes. Optional AXE_PATH runs targeted WCAG checks at 390 and 1440. These are targeted checks, not a comprehensive accessibility or security certification.

## Evidence limits
Historical outcomes are owner-reported; original linked outreach, meeting and payment records are not published. The public FreeZone screenshot corroborates a public deliverable only. Practice datasets and forward forecasts are explicitly separate from reported activity. Private customer and contact records do not belong in public pages or public repository artifacts.
