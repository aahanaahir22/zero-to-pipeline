# BI authoring kit — native-platform verification pending

The public CSV and model are fictional training data. The authoring kit contains Power Query M and DAX expressions, not a PBIX or a verified native Tableau workbook. Platform execution still requires Power BI Desktop (free Windows application) or an authorized supported workspace, and Tableau Public authoring access.

## Model
- Accounts: one row per fictional account; unique account_id. One-to-many to Leads and Opportunities.
- Opportunities: one row per opportunity at the fixed 2026-12-15 snapshot. Join directly to Account; do not activate a second Lead-to-Opportunity relationship that creates an ambiguous path.
- Leads: one row per lead; converted date exists for converted records only.
- Activities and Transitions: one event each; join to Opportunities, not both Accounts and Opportunities.
- Targets: one month-market row; separate dimensions for month and market. Do not sum target after joining to opportunity rows. Do not show target under filters for rep, source, stage or industry.
- Campaigns: one market, practice channel and month; hypothetical spend/clicks/conversions, no campaigns launched.
- Dates: use actual dates for opened, closed, expected close and activity with separate role-playing date tables. Fixed snapshot data cannot reconstruct earlier stage values.
- All dollar amounts are USD; no exchange rates inferred. Bookings are fictional deal amounts, not cash revenue.

## Power BI Desktop
Import CSVs and use the Power Query file with a local DataFolder parameter. Set opportunity probability to decimal, amounts to USD and dates to Date. Copy measures individually into the semantic model; compare the unfiltered result to data/reconciliation.json. Create five report pages:
1. Executive: Open Pipeline, Weighted Pipeline, Booked Deal Value, Win Rate, filters for market/industry/rep.
2. Funnel: stage count and amount, lead conversion by market (different grains), closed cycle duration.
3. Forecast: expected close month by open pipeline and weighted estimate; overdue separate; target only at comparable month-market grain.
4. Market: three market breakdowns and linked Market Entry public indicator file, source years and limitations separate.
5. Practice marketing: market/channel spend, clicks and conversions; weighted CPA/CPC; do not join campaign rows to deals or label ROAS without attribution revenue.
Use slicers and an opportunity detail drill-through. Save a genuine PBIX only from Desktop after checking measures. Export sanitized screenshots with visible platform interface.

## Tableau Public workflow
Connect data/opportunities.csv with type inference reviewed. Create calculated fields:
- Open Pipeline: IF [outcome]="open" THEN [amount_usd] END
- Weighted Pipeline: IF [outcome]="open" THEN [amount_usd]*[probability] END
- Closed: IF [outcome]="open" THEN 0 ELSE 1 END
- Win: IF [outcome]="won" THEN 1 ELSE 0 END
- Win rate: IF SUM([Closed])=0 THEN NULL ELSE SUM([Win])/SUM([Closed]) END
- Closed cycle days: IF [outcome]<>"open" THEN DATEDIFF('day',[opened],[closed]) END
- Account stage count: { FIXED [market], [stage] : COUNTD([opportunity_id]) } (explain context filters)
Build stage distribution, forecast by expected month, market map only with correct geography, rep/industry filters, and a sheet-action drill-down. Save/download genuine workbook after opening in Tableau Public; publication must contain only fictional data. No public link is invented.

## Official references
Microsoft Learn: https://learn.microsoft.com/power-bi/fundamentals/desktop-getting-started
Tableau Public: https://www.tableau.com/products/public
Tableau Public is public data; the free desktop tool and free public authoring do not imply paid service sharing or private dashboards.
