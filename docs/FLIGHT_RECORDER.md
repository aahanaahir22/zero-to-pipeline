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
