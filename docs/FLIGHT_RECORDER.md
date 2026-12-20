# Deal Flight Recorder · model contract v1

The read-only historical timeline reproduces the owner-reported case, not event-level verified data. All alternative scenarios are illustrative and not used to infer actual commercial performance. No outreach is sent.

## Decision dependencies
Market changes baseline conditional probabilities and cost/account (illustrative assumptions, not benchmarks). Qualification changes reply/meeting probabilities and acquisition costs. Messaging changes reply and closing probability; discovery changes proposal probability. Negotiation affects price and close probability, including a walk-away option. Payment terms affect timing and a modeled close probability. Scope changes delivery hours, price if billed, and capacity. Evidence fixtures are independently analyzed; their observed effect is deliberately not applied as a forecast uplift.

## Forecast
- All monetary inputs and outputs in the domain engine are integer US cents; displayed figures convert to USD. Expected values may be fractional cents.
- Funded accounts = min(eligible outreach, floor(acquisition budget / cost per account)).
- Each seeded Xorshift32 trial draws independent sequential Bernoulli outcomes for reply, meeting, proposal, potential win; each conditional probability is bounded [0,1]. Rates are not fitted to historical aggregate numbers.
- Accepted wins = min(potential wins, floor(available hours / hours per accepted deal)). Unserved potential wins represent demand exceeding capacity, not booked revenue.
- Revenue = accepted wins × (base fee + approved change fee). Gross profit = revenue − direct hours × hourly cost. Contribution = gross profit − acquisition − fixed cost, deducted once.
- Trial count 2,000; percentile order statistic uses floor((n−1)p). P10/P50/P90 are simulated quantiles, not confidence intervals; sampling noise and parameter uncertainty are distinct. Target chance and loss chance are proportions of the trials.
- Reverse plan: required wins = ceil(target / price). Required outreach = ceil(required wins / product of conditional probabilities). Capacity and budget gates checked against current plan. This is an expectation-based approximation, not an assurance of target attainment. Break-even wins = ceil((acquisition + fixed cost)/gross profit per deal) when profit positive.
- Cash schedule: 40% base deposit day 0, 30% base milestone day 14, 30% balance day 28 plus delay; or 100% base balance on delivery plus delay. Initial cost day 1, remaining cost day 15, extra hours day 21, approved change fee day 35 plus delay. Per-deal peak gap is negative minimum cumulative cash. Portfolio funding exposure assumes all accepted deals run concurrently and adds acquisition/fixed costs upfront; it is a conservative simplified estimate, not a weekly treasury forecast.
- Walk-away yields zero revenue, zero direct hours, no capacity reserved; previously incurred outreach and fixed costs persist.
- Example guardrail: hold on expected loss; revise on infeasible target; cautious pilot when target probability below 70%. This is an illustrative threshold.

## Reproduce
Open flight.html, use defaults, then Export JSON. The record includes version, validated scenario, results and FNV-1a checksum; this is corruption detection only. Import recomputes the whole result and rejects mismatches. The model accepts bounded whitelisted fields only. No customer identities or private data are included. Browser session storage retains current scenario and five branch snapshots; Reset removes those snapshots. Undo is in-memory.

Default seed 20261010, 250 funded accounts, $517.50 acquisition, 48 hours per accepted deal, two delivery slots. One deal produces $920 revenue and $344 gross profit; peak deal gap $16. Target $2,400 is impossible with two slots. This fixture can be independently checked from source or the included tests.

## Verification
`node --test tests/*.test.cjs` includes deterministic seed reproduction, funding constraints, zero-capacity, zero-budget, walk-away, separately timed scope payment, checksum and statistical regression. Optional browser regression: `CHROMIUM_PATH=/path/to/chromium python tests/flight-browser.py` (requires Python Playwright + Chromium).

## Known limitations
No fitted market-specific conversion estimates, exchange-rate or tax model, individual deal heterogeneity, correlated outcomes, seasonality, parameter uncertainty, authenticated record signatures, or scheduling optimization. The historical case, original Excel/deck/video, legacy CRM and reference resources remain independent and are not silently regenerated from this simulated model. The lab is not a real marketing experiment or a multi-user production sales system.

## Recruiter challenge and decision trail

The optional launch brief starts at 100 eligible accounts, $300 acquisition cap, 120 delivery hours and a $5,000 revenue objective. The initial plan is deliberately infeasible: the candidate should explain what needs to change rather than pretend the target is achievable. Inputs remain editable to explore trade-offs. Nine transparent pass/review/revise checks cover commercial feasibility, profitability, cash, scope, analytical reasoning, data quality, risk, capacity and decision consistency. This is not a hiring score. The comparison runs the same model for protect-fee, discounted-price and walk-away offers. The walk-away option assumes no alternative project revenue. Direct-cost reservation price excludes sunk acquisition/fixed costs and is not a complete willingness-to-accept analysis.

The most recent 30 simulated changes retain validated before/after configuration snapshots in session storage, with a replay action. Saved branches can be restored. The Markdown readout includes assessment checks and the decision trail; the JSON integrity record reproduces the current model only. The rounded reverse-stage approach rounds up after each conditional conversion; the expectation-based total is separately displayed.

Run `python analytics/flight_reference.py` to independently reconcile exact default binomial probabilities with seeded Monte Carlo. Exact expected accepted wins 1.8585; simulated 1.8400. Exact loss probability 11.6806%; simulated 13.0500%. Differences are expected Monte Carlo sampling variation.

## Local release audit (20 December 2026)

- Node regression suite: 15 passing tests. Existing Python/SQLite fixture passed; independent exact-binomial reference passed.
- Playwright Chromium at 1440×900 and 390×844: scenario choices, branch comparison/restore, undo, assignment imbalance, zero capacity, JSON download/import, recruiter challenge, assessment and trail replay; no JavaScript page errors or horizontal overflow.
- Local axe scan of the initial Flight Recorder view at both sizes: zero detected WCAG 2 A/AA and 2.1 A/AA rule violations; 26 rules passed at each size. Automated scans are partial, not a WCAG conformance certification.
- Local, unthrottled headless Chromium navigation (one run each): DOMContentLoaded 255 ms desktop / 181 ms mobile viewport; load 259 / 183 ms. Five default single-model runs per viewport: 22–44 ms desktop, 22–42 ms mobile. These are local development measurements, not field data or mobile-device performance scores.
