"""Synthetic reconciliation fixture. Run with python analytics/check.py."""
from pathlib import Path
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE opportunities(id INTEGER PRIMARY KEY, market TEXT, stage TEXT,
                           value_cents INTEGER, probability REAL CHECK(probability BETWEEN 0 AND 1));
CREATE TABLE events(opportunity_id INTEGER, kind TEXT, day TEXT);
CREATE TABLE payments(opportunity_id INTEGER, cents INTEGER);
INSERT INTO opportunities VALUES (1,'Practice A','Delivery',50000,1),(2,'Practice B','Proposal',70000,0.4);
INSERT INTO events VALUES (1,'pitch','2026-01-01'),(1,'reply','2026-01-03'),
 (1,'meeting','2026-01-04'),(1,'meeting','2026-01-05');
INSERT INTO payments VALUES(1,20000),(1,30000);
""")
rows = db.execute(Path(__file__).with_name("report.sql").read_text()).fetchall()
assert len(rows) == 2
assert rows[0][-4:] == (2, 2, 50000, 0)
assert rows[1][-4:] == (None, 0, 0, 28000)
print("Synthetic fixture passed. Two meetings, two receipts, $500 collected, $280 weighted open.")
