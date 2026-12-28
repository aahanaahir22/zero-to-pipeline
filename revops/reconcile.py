"""Independent pandas calculations and validation for fixed-snapshot practice data."""
from pathlib import Path
import pandas as pd, json, hashlib
P=Path(__file__).parent/'data'
def calculate():
    raw=(P/'commercial.json').read_bytes(); data=json.loads(raw)
    a=pd.DataFrame(data['accounts']);l=pd.DataFrame(data['leads']);o=pd.DataFrame(data['opportunities']);t=pd.DataFrame(data['transitions'])
    assert a.account_id.is_unique and l.lead_id.is_unique and o.opportunity_id.is_unique
    assert set(l.account_id)<=set(a.account_id) and set(o.account_id)<=set(a.account_id) and set(o.lead_id)<=set(l.lead_id)
    assert o.provenance.eq('synthetic').all() and a.provenance.eq('synthetic').all() and o.snapshot_date.eq(data['as_of']).all()
    assert o.probability.between(0,1).all() and o.amount_usd.ge(0).all()
    assert set(o.lead_id)==set(l[l.converted].lead_id)
    assert not t.duplicated(['opportunity_id','sequence']).any()
    x=o[o.outcome=='open'];w=o[o.outcome=='won'];c=o[o.outcome!='open'];age=(pd.to_datetime(c.closed)-pd.to_datetime(c.opened)).dt.days
    return {'dataset_sha256':hashlib.sha256(raw).hexdigest(),'as_of':data['as_of'],'classification':data['classification'],'accounts':len(a),'leads':len(l),'converted_leads':int(l.converted.sum()),'opportunities':len(o),'open':len(x),'pipeline_usd':int(x.amount_usd.sum()),'weighted_pipeline_usd':round(float((x.amount_usd*x.probability).sum()),2),'closed_won':len(w),'closed_lost':len(c)-len(w),'booked_usd':int(w.amount_usd.sum()),'win_rate':len(w)/len(c) if len(c) else None,'mean_sales_cycle_days':float(age.mean()) if len(c) else None,'leads_conversion':float(l.converted.mean()),'stale_open':int(((pd.Timestamp(data['as_of'])-pd.to_datetime(x.last_activity)).dt.days>14).sum())}
if __name__=='__main__':
    r=calculate(); (P/'reconciliation.json').write_text(json.dumps(r,indent=2,sort_keys=True)+'\n');print(json.dumps(r,indent=2))
