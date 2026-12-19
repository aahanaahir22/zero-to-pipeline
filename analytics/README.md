# Reproducible commercial analysis

Run `python analytics/analyze.py` using Python 3.10+; no dependencies, credentials or data downloads. The historical JSON contains only aggregated owner-reported counts. The SQL creates a separate relational schema, views and tiny, deliberately synthetic fixture for join-cardinality tests. The duplicate pitch, repeat meeting, two quotation revisions and installment payments exercise deduplication and revenue reconciliation.

| View | Grain | Method |
|---|---|---|
| outreach_performance | campaign | contacts deduplicated before joins |
| first_responses | campaign × contact | window rank, first response and lag |
| first_meetings | campaign × account | first date plus event count |
| stage_times | opportunity × entered stage | LEAD and date difference; current row has null duration |
| stage_reach | campaign × stage | distinct reached opportunity; not sequential conversion probability |
| commercial_performance | campaign | payments pre-aggregated; resolved win rate; weighted open pipeline |
| market_performance | market × campaign | paid revenue and won count |
| lost_opportunities | campaign × reason | null classified unknown |
| pipeline_aging | open opportunity | last recorded stage date |
| data_quality | issue | invalid date sequence and missing probability |

The historical JSON is generated from the browser intelligence module with `node -e 'console.log(JSON.stringify(require("./dist/intelligence").historical,null,2))'`. A CI check compares them. The historical aggregates cannot support cohort attribution, stage-by-stage conversion, CAC, or profit. Forecasts and sensitivity assumptions are explicitly illustrative.
