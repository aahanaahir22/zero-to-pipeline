-- One row per opportunity. Payments are grouped before joining to activity.
WITH timeline AS (
  SELECT opportunity_id,
         MIN(CASE WHEN kind='pitch' THEN day END) AS first_pitch,
         MIN(CASE WHEN kind='reply' THEN day END) AS first_reply,
         MIN(CASE WHEN kind='meeting' THEN day END) AS first_meeting,
         COUNT(CASE WHEN kind='meeting' THEN 1 END) AS meetings
  FROM events GROUP BY opportunity_id
), receipts AS (
  SELECT opportunity_id, SUM(cents) AS paid FROM payments GROUP BY opportunity_id
)
SELECT o.id, o.market, o.stage, t.first_pitch, t.first_reply, t.first_meeting,
       julianday(t.first_reply)-julianday(t.first_pitch) AS response_days,
       COALESCE(t.meetings,0) AS meetings, COALESCE(r.paid,0) AS paid_cents,
       CASE WHEN o.stage IN ('Won','Lost','Delivery') THEN 0
            ELSE o.value_cents * o.probability END AS weighted_open_cents
FROM opportunities o LEFT JOIN timeline t ON o.id=t.opportunity_id
LEFT JOIN receipts r ON o.id=r.opportunity_id ORDER BY o.id;
