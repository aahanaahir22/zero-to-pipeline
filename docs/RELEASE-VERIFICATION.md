# Release verification — 19 December 2026

## Scope
Private owner CRM, account-level experiment lab, public delivery evidence and accessible recruiter surfaces. Historical data remains owner-reported; no new live sales campaign was launched. The private database contains no genuine prospect or evidence records until the owner supplies them.

## Live-service smoke test
Production deployment first verified: `dpl_DkZa3FSTfXfpaGcJFr3sFejvGs1N` (then superseded by accessibility/font refinement deployment `dpl_2nYu2rSLftzFs7KcGMF1dCdSCHNV`).
- Public home, owner sign-in page and experiment lab HTTP 200.
- Unauthenticated API: HTTP 401.
- Owner access-key login: HTTP 200, Secure/HttpOnly session cookie.
- Authenticated empty database read: HTTP 200.
- Save temporary explicitly labelled verification account: HTTP 200.
- Reuse stale version: HTTP 409; read-back persisted correct record.
- Restore empty state: HTTP 200.
- Text test attachment upload, private download, removal: HTTP 200.
- Logout: HTTP 200; subsequent authenticated endpoint request: HTTP 401.
- Temporary account and file were removed. Audit events remain; they are product verification, not commercial activities.

## Regression tests
`node --test tests/*.test.cjs`: all nine test entries passed. This includes the previous domain/render/sales suites plus six new owner and experiment cases.
`python analytics/check.py`: fixture reconciliation passed.
No browser runtime errors in the route/viewport checks below.

## Browser accessibility and responsiveness
Local build, Chromium, 19 Dec 2026: 9 routes × 4 widths (320, 390, 768, 1440 px); no horizontal document overflow or page errors. Routes: overview, case, recruiter brief, accounts, decisions, forecast, campaign, experiment, owner sign-in. axe-core WCAG 2 A/AA and WCAG 2.1 A/AA checks at 390 and 1440 px found zero automated violations on the final local build. This is not a complete manual assistive-technology audit; the private signed-in screens were verified through authenticated API smoke tests, not a full axe audit.

## Lighthouse
Local static preview, Chromium, Lighthouse default simulated mobile profile. A single run is a lab estimate, not field Core Web Vitals.
| Measure | Before font/contrast fixes | Final local run |
|---|---:|---:|
| Performance | 78 | 89 |
| Accessibility | 96 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| First Contentful Paint | 3.2 s | 2.3 s |
| Largest Contentful Paint | 4.4 s | 3.1 s |
| Total blocking time | 0 ms | 80 ms |
| Cumulative layout shift | 0 | 0.096 |

The 95 performance stretch target has not been met. Retained first-screen image and animation; WOFF2 fonts, explicit image and headline font preloads, contrast and accessible region fixes reduced measured loading time. Further improvement should optimize CSS delivery and hero rendering, then retest within the same conditions.

## Limits
Single-owner credential model, no MFA/multi-tenant authorization; no independent penetration test. Browser-local records and attachments require explicit migration. The public FreeZone screenshot verifies only the site's public availability on the capture date, not payment or business outcome. Native Excel recalculation and historical commercial records remain open. No campaign messages or paid ads were sent.


## Combined release reconciliation
A concurrent commercial-intelligence upgrade was reconciled with the owner CRM and account-level experiment lab. The combined build retained the encrypted offline vault and aggregate experimentation tools alongside the new capabilities. In the same 36 viewport checks and 18 automated axe scans, no horizontal overflow, automated violations or page errors were detected. All ten Node test entries, including 25 intelligence assertions, and Python fixture reconciliation passed. The combined local Lighthouse run measured 85 performance / 100 accessibility / 100 best practices / 100 SEO, FCP 2.3 s, LCP 3.7 s, TBT 90 ms, CLS 0.096. The earlier 89 score refers to the narrower build, not the combined build. Production deployment `dpl_HQnFyFab1j2npwiXt4kokpg6DcgX` is READY; all four GitHub check runs passed on the combined source.
