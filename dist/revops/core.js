(function(root,factory){const lib=factory();if(typeof module==='object')module.exports=lib;else root.RevOps=lib})(globalThis,function(){
'use strict';
const days=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
const stages=['discovery','qualified','proposal','negotiation','closed won','closed lost'];
const pass=(row,filter,keys)=>keys.every(k=>!filter[k]||filter[k]===row[k]);
const sum=(a,f)=>a.reduce((n,r)=>n+f(r),0);
function validate(d){
 if(d?.schema!=='commercial-training-v1'||d.classification!=='SYNTHETIC PRACTICE ONLY'||!/^\d{4}-\d{2}-\d{2}$/.test(d.as_of))throw Error('Only the versioned synthetic practice dataset is permitted.');
 for(const [t,id] of [['accounts','account_id'],['contacts','contact_id'],['leads','lead_id'],['opportunities','opportunity_id'],['activities','activity_id']]){const seen=new Set();if(!Array.isArray(d[t]))throw Error('Missing '+t);for(const r of d[t]){if(r.provenance!=='synthetic'||typeof r[id]!=='string'||!r[id].startsWith('PRACTICE-')||seen.has(r[id]))throw Error('Invalid / duplicate '+t+' record');seen.add(r[id])}}
 const accountIds=new Set(d.accounts.map(x=>x.account_id)),leadIds=new Set(d.leads.filter(x=>x.converted).map(x=>x.lead_id));
 const used=new Set();for(const r of d.opportunities){if(!leadIds.has(r.lead_id)||used.has(r.lead_id)||!accountIds.has(r.account_id)||!stages.includes(r.stage)||!['open','won','lost'].includes(r.outcome)||r.snapshot_date!==d.as_of||!Number.isFinite(r.amount_usd)||r.amount_usd<0||!Number.isFinite(r.probability)||r.probability<0||r.probability>1||!Number.isFinite(Date.parse(r.opened))||r.opened>d.as_of||((r.outcome==='open')!==(!r.closed))||(r.outcome==='open'&&r.stage.startsWith('closed'))||(r.outcome!=='open'&&r.stage!=='closed '+r.outcome)||(r.closed&&(r.closed<r.opened||r.closed>d.as_of))||!Number.isFinite(Date.parse(r.last_activity))||r.last_activity<r.opened||r.last_activity>d.as_of||!Number.isFinite(Date.parse(r.expected_close)))throw Error('Inconsistent opportunity '+r.opportunity_id);used.add(r.lead_id)}
 if(used.size!==leadIds.size)throw Error('Converted lead mapping incomplete');
 return d;
}
function analyze(d,filter={},scenario='base'){
 validate(d);if(!['conservative','base','optimistic'].includes(scenario))throw Error('Unknown scenario');
 const fields=['market','rep','source','industry'],accounts=d.accounts.filter(r=>pass(r,filter,fields)),ids=new Set(accounts.map(r=>r.account_id)),leads=d.leads.filter(r=>ids.has(r.account_id)),eligible=d.opportunities.filter(r=>ids.has(r.account_id)),rows=eligible.filter(r=>pass(r,filter,['stage'])&&(!filter.month||r.expected_close.slice(0,7)===filter.month)),opened=rows.filter(r=>r.outcome==='open'),closed=rows.filter(r=>r.outcome!=='open'),won=closed.filter(r=>r.outcome==='won'),lost=closed.filter(r=>r.outcome==='lost');
 const factor={conservative:.75,base:1,optimistic:1.25}[scenario],weight=r=>r.amount_usd*Math.min(1,r.probability*factor),stale=opened.filter(r=>days(r.last_activity,d.as_of)>14),overdue=opened.filter(r=>r.expected_close<d.as_of),months={};
 for(const r of opened){const key=r.expected_close<d.as_of?'Overdue':r.expected_close.slice(0,7);months[key]??={count:0,pipeline:0,weighted:0};months[key].count++;months[key].pipeline+=r.amount_usd;months[key].weighted+=weight(r)}
 const targetSet=d.targets.filter(r=>(!filter.market||r.market===filter.market)&&(!filter.month||r.month===filter.month));
 // Target grain = month & market only. Never allocate a target to rep/source/industry/stage.
 const comparable=!filter.rep&&!filter.source&&!filter.industry&&!filter.stage&&!!filter.month;const target=comparable?sum(targetSet,r=>r.target_usd):null;
 return {as_of:d.as_of,classification:d.classification,scenario,accounts:accounts.length,leads:leads.length,converted_leads:leads.filter(r=>r.converted).length,leads_conversion:leads.length?leads.filter(r=>r.converted).length/leads.length:null,opportunities:rows.length,open:opened.length,pipeline_usd:sum(opened,r=>r.amount_usd),weighted_pipeline_usd:sum(opened,weight),closed_won:won.length,closed_lost:lost.length,booked_usd:sum(won,r=>r.amount_usd),win_rate:closed.length?won.length/closed.length:null,mean_sales_cycle_days:closed.length?sum(closed,r=>days(r.opened,r.closed))/closed.length:null,mean_deal_size_usd:won.length?sum(won,r=>r.amount_usd)/won.length:null,stale_open:stale.length,overdue_open:overdue.length,target_usd:target,coverage:target?sum(opened,r=>r.amount_usd)/target:null,forecast_gap_usd:target!==null?target-sum(opened,weight):null,months,stageCounts:Object.fromEntries(stages.map(s=>[s,{count:rows.filter(r=>r.stage===s).length,value:sum(rows.filter(r=>r.stage===s),r=>r.amount_usd)}])),stale,rows};
}
return {validate,analyze,stages};
});
