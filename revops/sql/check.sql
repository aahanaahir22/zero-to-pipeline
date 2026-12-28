SET search_path=revops_training,public;
DO $$
DECLARE a record;
BEGIN
 SELECT sum(open_count) o,sum(pipeline_usd) p,sum(weighted_pipeline_usd) w,sum(wins) won,sum(losses) lost,sum(booked_usd) booked,sum(stale_open) stale INTO a FROM market_pipeline;
 IF a.o<>22 OR a.p<>212500 OR a.w<>112375 OR a.won<>13 OR a.lost<>7 OR a.booked<>119000 OR a.stale<>7 THEN RAISE EXCEPTION 'Postgres reconciliation failed: %',a; END IF;
 IF (SELECT count(*) FROM leads)<>60 OR (SELECT count(*) FROM leads WHERE converted)<>42 OR (SELECT count(*) FROM opportunities)<>42 THEN RAISE EXCEPTION 'Source record reconciliation failed'; END IF;
 IF EXISTS(SELECT 1 FROM opportunities o JOIN leads l USING(lead_id) WHERE l.account_id<>o.account_id OR NOT l.converted) THEN RAISE EXCEPTION 'Invalid converted lead/account linkage'; END IF;
END $$;
SELECT 'PostgreSQL synthetic snapshot reconciled' AS result;
SELECT * FROM market_pipeline ORDER BY market;
SELECT * FROM lead_conversion ORDER BY market;
