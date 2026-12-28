"""Generate entirely fictional commercial training data. No customer records, no CRM writes."""
from datetime import date,timedelta
from pathlib import Path
import json,csv,hashlib
BASE=Path(__file__).parent
ASOF=date(2026,12,15)
MARKETS=[('UK','United Kingdom'),('UAE','United Arab Emirates'),('SG','Singapore')]
STAGES=[('discovery',.15),('qualified',.35),('proposal',.55),('negotiation',.75)]
SOURCES=['practice-search','practice-referral','practice-partner']
def make():
    accounts=[]; leads=[]; opportunities=[]; activities=[]; transitions=[]; targets=[]; contacts=[]; campaigns=[]
    for i in range(60):
        market,name=MARKETS[i%3]; account=f'PRACTICE-A{i+1:03}'
        rep=f'Practice rep {1+(i//3)%3}'; source=SOURCES[(i//3)%3]
        account_record={'account_id':account,'account_name':f'Fictional account {i+1:03}','market':market,'industry':['Wholesale','Logistics','Manufacturing'][(i//9)%3],'rep':rep,'source':source,'provenance':'synthetic'}
        accounts.append(account_record)
        contacts.append({'contact_id':f'PRACTICE-C{i+1:03}','account_id':account,'role':['Economic buyer','Champion','Technical reviewer'][i%3],'provenance':'synthetic'})
        opted=i<42
        created=ASOF-timedelta(days=180-i*2)
        leads.append({'lead_id':f'PRACTICE-L{i+1:03}','account_id':account,'created':str(created),'converted':opted,'converted_date':str(created+timedelta(days=4)) if opted else None,'provenance':'synthetic'})
        if not opted:continue
        opened=created+timedelta(days=4); stage,prob=STAGES[i%4]
        outcome='won' if i%5==0 or i%7==0 else 'lost' if i%4==0 else 'open'
        closed=opened+timedelta(days=20+i%21) if outcome!='open' else None
        expected=(ASOF+timedelta(days=(i%5)*14-7)) if not closed else closed
        if closed:stage='closed '+outcome;prob=1 if outcome=='won' else 0
        amount=3000+((i*37)%30)*500
        last=closed if closed else max(opened,ASOF-timedelta(days=i%23))
        op={'opportunity_id':f'PRACTICE-O{i+1:03}','account_id':account,'lead_id':f'PRACTICE-L{i+1:03}','market':market,'industry':account_record['industry'],'rep':rep,'source':source,'stage':stage,'outcome':outcome,'amount_usd':amount,'probability':prob,'opened':str(opened),'closed':str(closed) if closed else None,'expected_close':str(expected),'last_activity':str(last),'snapshot_date':str(ASOF),'provenance':'synthetic'}
        opportunities.append(op)
        activities.append({'activity_id':f'PRACTICE-E{i+1:03}','opportunity_id':op['opportunity_id'],'activity_date':str(last),'kind':'practice review','provenance':'synthetic'})
        # Explicit artificial training stage events; never infer these from a final snapshot.
        transitions.append({'opportunity_id':op['opportunity_id'],'sequence':1,'stage':'discovery','event_date':str(opened),'provenance':'synthetic'})
        if stage!='discovery':
            transitions.append({'opportunity_id':op['opportunity_id'],'sequence':2,'stage':stage,'event_date':str(closed or max(opened,min(ASOF,opened+timedelta(days=8)))),'provenance':'synthetic'})
    for m,_ in MARKETS:
        for month in ['2026-12','2027-01','2027-02']:
            targets.append({'market':m,'month':month,'target_usd':35000,'provenance':'synthetic'})
        for c,spend,clicks,conv in [('Search',2000,1000,15),('Display',1000,2400,5)]:
            campaigns.append({'market':m,'channel':c,'month':'2026-12','spend_usd':spend,'clicks':clicks,'conversions':conv,'provenance':'synthetic scenario; no ads ran'})
    return {'schema':'commercial-training-v1','as_of':str(ASOF),'classification':'SYNTHETIC PRACTICE ONLY','accounts':accounts,'contacts':contacts,'leads':leads,'opportunities':opportunities,'activities':activities,'transitions':transitions,'targets':targets,'campaigns':campaigns}
def main():
    d=make(); out=BASE/'data';out.mkdir(exist_ok=True)
    s=json.dumps(d,indent=2,sort_keys=True)+'\n';(out/'commercial.json').write_text(s)
    for table,rows in d.items():
        if not isinstance(rows,list):continue
        with (out/(table+'.csv')).open('w',newline='') as f:
            w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
    print('Generated',len(d['accounts']),'fictional accounts,',len(d['opportunities']),'fictional opportunities',hashlib.sha256(s.encode()).hexdigest())
if __name__=='__main__':main()
