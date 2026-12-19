-- All granular reporting is restricted to explicit synthetic/future campaign records.
CREATE VIEW outreach_performance AS
WITH p AS (SELECT campaign_id,contact_id,COUNT(*) sent FROM outreach GROUP BY 1,2),
r AS (SELECT o.campaign_id,o.contact_id, MIN(CASE WHEN r.positive=1 THEN r.responded_at END) first_positive, MIN(r.responded_at) first_response FROM outreach o JOIN response r ON r.outreach_id=o.id GROUP BY 1,2)
SELECT p.campaign_id,COUNT(*) unique_contacts,SUM(p.sent) outreach_events,COUNT(r.first_positive) positive_contacts,COUNT(r.first_response) responding_contacts,1.0*COUNT(r.first_positive)/NULLIF(COUNT(*),0) positive_ratio
FROM p LEFT JOIN r ON r.campaign_id=p.campaign_id AND r.contact_id=p.contact_id GROUP BY 1;
CREATE VIEW first_responses AS
WITH firsts AS (SELECT o.campaign_id,o.contact_id,r.responded_at,o.sent_at,r.positive,ROW_NUMBER() OVER(PARTITION BY o.campaign_id,o.contact_id ORDER BY r.responded_at,r.id) rn FROM outreach o JOIN response r ON r.outreach_id=o.id)
SELECT campaign_id,contact_id,responded_at,positive,24*(julianday(responded_at)-julianday(sent_at)) response_lag_hours FROM firsts WHERE rn=1;
CREATE VIEW first_meetings AS SELECT campaign_id,account_id,MIN(held_at) first_meeting,COUNT(*) meeting_events FROM meeting GROUP BY 1,2;
CREATE VIEW stage_times AS SELECT opportunity_id,stage,entered_at,LEAD(entered_at) OVER(PARTITION BY opportunity_id ORDER BY entered_at) next_at, julianday(LEAD(entered_at) OVER(PARTITION BY opportunity_id ORDER BY entered_at))-julianday(entered_at) days_in_completed_stage FROM stage_history;
CREATE VIEW stage_reach AS SELECT o.campaign_id,h.stage,COUNT(DISTINCT h.opportunity_id) opportunities_reached FROM stage_history h JOIN opportunity o ON o.id=h.opportunity_id GROUP BY 1,2;
CREATE VIEW commercial_performance AS
WITH payments AS (SELECT opportunity_id,SUM(amount_usd) revenue FROM payment GROUP BY 1)
SELECT o.campaign_id,COUNT(*) opportunities,SUM(CASE WHEN stage IN ('Closed-won','Customer onboarding','Delivery completed') THEN 1 ELSE 0 END) won,SUM(CASE WHEN stage='Closed-lost' THEN 1 ELSE 0 END) lost,
1.0*SUM(CASE WHEN stage IN ('Closed-won','Customer onboarding','Delivery completed') THEN 1 ELSE 0 END)/NULLIF(SUM(CASE WHEN stage IN ('Closed-won','Customer onboarding','Delivery completed','Closed-lost') THEN 1 ELSE 0 END),0) win_rate,
SUM(CASE WHEN stage NOT IN ('Closed-won','Customer onboarding','Delivery completed','Closed-lost') THEN value_usd*probability END) weighted_open_pipeline,
SUM(CASE WHEN stage NOT IN ('Closed-won','Customer onboarding','Delivery completed','Closed-lost') AND probability IS NULL THEN 1 ELSE 0 END) unscored_open,
COALESCE(SUM(payments.revenue),0) collected_revenue,AVG(CASE WHEN stage IN ('Closed-won','Customer onboarding','Delivery completed') THEN julianday(closed_at)-julianday(opened_at) END) avg_sales_cycle_days
FROM opportunity o LEFT JOIN payments ON payments.opportunity_id=o.id GROUP BY 1;
CREATE VIEW market_performance AS
WITH p AS (SELECT opportunity_id,SUM(amount_usd) amount FROM payment GROUP BY 1)
SELECT a.market,o.campaign_id,COUNT(*) opportunities,SUM(CASE WHEN o.stage IN ('Closed-won','Customer onboarding','Delivery completed') THEN 1 ELSE 0 END) won,COALESCE(SUM(p.amount),0) revenue FROM opportunity o JOIN account a ON a.id=o.account_id LEFT JOIN p ON p.opportunity_id=o.id GROUP BY 1,2;
CREATE VIEW lost_opportunities AS SELECT campaign_id,COALESCE(loss_reason,'Unknown') reason,COUNT(*) lost FROM opportunity WHERE stage='Closed-lost' GROUP BY 1,2;
CREATE VIEW pipeline_aging AS SELECT o.id,o.campaign_id,o.stage,MAX(h.entered_at) last_stage_change,julianday('now')-julianday(MAX(h.entered_at)) age_days FROM opportunity o LEFT JOIN stage_history h ON h.opportunity_id=o.id WHERE o.stage NOT IN ('Closed-won','Closed-lost','Customer onboarding','Delivery completed') GROUP BY o.id;
CREATE VIEW data_quality AS SELECT 'response precedes outreach' issue,COUNT(*) count FROM response r JOIN outreach o ON o.id=r.outreach_id WHERE r.responded_at<o.sent_at UNION ALL SELECT 'close predates opening',COUNT(*) FROM opportunity WHERE closed_at<opened_at UNION ALL SELECT 'open missing probability',COUNT(*) FROM opportunity WHERE stage NOT IN ('Closed-won','Closed-lost','Customer onboarding','Delivery completed') AND probability IS NULL;
