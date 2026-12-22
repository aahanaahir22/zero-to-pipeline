"""Reproducible SQLite QA and historical reconciliation. Standard library only."""
import json, sqlite3, pathlib, math
from datetime import date
ROOT=pathlib.Path(__file__).parent
def load():
    db=sqlite3.connect(":memory:")
    db.row_factory=sqlite3.Row
    for fn in ("schema.sql","queries.sql","synthetic.sql"):
        db.executescript((ROOT/fn).read_text())
    return db
def historical():
    h=json.loads((ROOT/"historical.json").read_text())
    n=h["outreach"]
    return {"positive_response_ratio":h["positive"]/n,"meeting_ratio":h["meetings"]/n,"paying_customer_ratio":h["customers"]/n,"revenue_per_pitch":h["revenue"]/n,"elapsed_days":(date.fromisoformat(h["close"])-date.fromisoformat(h["start"])).days}
def model(n,reply,close,value,capacity=None):
    assert 0<=reply<=1 and 0<=close<=1 and n>=0 and value>=0 and (capacity is None or capacity>=0)
    wins=n*reply*close
    return min(wins,capacity if capacity is not None else math.inf)*value
def main():
    h=historical()
    assert h=={"positive_response_ratio":.22,"meeting_ratio":.18,"paying_customer_ratio":.004,"revenue_per_pitch":3.2,"elapsed_days":21}
    db=load()
    p=dict(db.execute("SELECT * FROM outreach_performance").fetchone())
    assert (p["unique_contacts"],p["outreach_events"],p["positive_contacts"])==(2,3,1)
    c=dict(db.execute("SELECT * FROM commercial_performance").fetchone())
    assert c["collected_revenue"]==1000 and c["weighted_open_pipeline"]==500 and c["avg_sales_cycle_days"]==7
    assert db.execute("SELECT meeting_events FROM first_meetings").fetchone()[0]==2
    assert db.execute("SELECT response_lag_hours FROM first_responses").fetchone()[0]==24
    assert db.execute("PRAGMA foreign_key_check").fetchall()==[]
    assert abs(model(250,.22,.02,800)-880)<1e-8
    assert model(250,.22,.02,800,1)==800
    print(json.dumps({"historical_owner_reported":h,"synthetic_test_only":{"outreach":p,"commercial":c},"illustrative_revenue_sensitivity":[{"response":r,"close":k,"revenue":model(250,r,k,800)} for r in (.165,.22,.275) for k in (.01,.02,.03)]},indent=2))
if __name__=="__main__":main()
