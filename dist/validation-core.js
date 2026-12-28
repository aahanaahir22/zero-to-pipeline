(function(root,factory){const lib=factory(typeof module==='object'?require('./experiment.js'):root.Experiment);if(typeof module==='object')module.exports=lib;else root.Validation=lib})(globalThis,function(Experiment){
'use strict';
const tasks=['research','qualification','negotiation','capacity'];
const kinds=['independent-self-report','owner-self-test'];
const outcomes=['completed','blocked','not-attempted'];
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const number=x=>typeof x==='number'&&Number.isFinite(x);
function validatePilot(p){
 if(!p||p.schema!=='ztp-pilot-v2'||p.consentToShare!==true||!kinds.includes(p.kind)||typeof p.reference!=='string'||!/^[a-zA-Z0-9_-]{3,40}$/.test(p.reference))throw Error('Invalid or non-consenting pilot report');
 if(!p.tasks||!tasks.every(k=>outcomes.includes(p.tasks[k]))||!Number.isInteger(p.minutes)||p.minutes<1||p.minutes>180||!['Very difficult','Difficult','Neutral','Easy','Very easy'].includes(p.ease)||!['Yes','Maybe','No'].includes(p.intent)||!Number.isFinite(Date.parse(p.capturedAt)))throw Error('Incomplete pilot report');
 return {reference:p.reference,kind:p.kind,minutes:p.minutes,ease:p.ease,intent:p.intent,tasks:Object.fromEntries(tasks.map(k=>[k,p.tasks[k]]))};
}
function pilotSummary(packets){
 const refs=new Set(),independent=[],self=[],rejected=[];
 for(const p of packets){try{const v=validatePilot(p),ref=v.reference.toLowerCase();if(refs.has(ref))throw Error('Duplicate participant reference');refs.add(ref);(v.kind==='independent-self-report'?independent:self).push(v);}catch(e){rejected.push(e.message)}}
 const n=independent.length,mins=independent.map(p=>p.minutes).sort((a,b)=>a-b),median=n?(mins[Math.floor((n-1)/2)]+mins[Math.floor(n/2)])/2:null;
 const taskCounts=Object.fromEntries(tasks.map(k=>[k,Object.fromEntries(outcomes.map(o=>[o,independent.filter(p=>p.tasks[k]===o).length]))]));
 return {independentReports:n,ownerSelfTests:self.length,rejected:rejected.length,taskCounts,allCompleted:independent.filter(p=>tasks.every(k=>p.tasks[k]==='completed')).length,medianMinutes:median,wouldUse:independent.filter(p=>p.intent==='Yes').length,openToUse:independent.filter(p=>p.intent==='Maybe').length,provenance:'Voluntary self-reports; identities and employment not independently authenticated. Owner tests excluded.'};
}
function practice(asOf){
 if(!['2026-12-08','2026-12-15'].includes(asOf))throw Error('Select a practice cutoff');
 // Same fixture at each cutoff; no named companies, outreach, CRM data or generated revenue.
 const rows=Array.from({length:250},(_,i)=>{
  const arm=i%2?'B':'A',j=Math.floor(i/2),positive=((j*37+11)%125)<(arm==='A'?23:28),meeting=positive&&((j*19+7)%23)<(arm==='A'?11:12);
  return {id:'PRACTICE-'+String(i+1).padStart(3,'0'),arm,assigned:'2026-12-01',positive:+positive+'',meeting:+meeting+'',won:'0',revenue:'0',messages:'1'};
 });
 const plan={asOf,windowDays:14,planned:Experiment.sampleSize(.08,.05),mde:.05,metric:'meeting'},result=Experiment.analyze(rows,plan);
 // Do not export future observed outcomes at the early cutoff.
 const snapshot=rows.map(r=>asOf==='2026-12-08'?{...r,positive:'',meeting:'',won:'',revenue:''}:r);
 const csv='account_id,arm,assigned_date,positive,meeting,won,revenue_usd,messages\n'+snapshot.map(r=>[r.id,r.arm,r.assigned,r.positive,r.meeting,r.won,r.revenue,r.messages].join(',')).join('\n')+'\n';
 return {kind:'SYNTHETIC PRACTICE ONLY',plan,result,csv};
}
function impact(p){
 if(!p||!['inquiries-per-week','quote-minutes','conversion-rate'].includes(p.metric))throw Error('Select a metric');
 for(const v of [p.baseline,p.followup]){if(!v||![v.start,v.end].every(isDate)||v.start>v.end||typeof v.source!=='string'||!v.source.trim()||v.source.length>160||!number(v.value)||v.value<0)throw Error('Both windows, values and evidence references are required');}
 if(p.baseline.end>=p.followup.start)throw Error('Observation periods must not overlap');
 const days=v=>(Date.parse(v.end)-Date.parse(v.start))/864e5+1;
 const value=v=>{
  if(p.metric==='inquiries-per-week'){if(!Number.isInteger(v.value))throw Error('Inquiry counts must be whole numbers');return v.value/days(v)*7}
  if(p.metric==='conversion-rate'){if(!Number.isInteger(v.value)||!Number.isInteger(v.denominator)||v.denominator<1||v.value>v.denominator)throw Error('Conversions need valid numerator and denominator');return v.value/v.denominator*100}
  if(!Number.isInteger(v.denominator)||v.denominator<1)throw Error('Quote timing needs a sample size');
  return v.value;
 };
 const before=value(p.baseline),after=value(p.followup);
 return {kind:'OWNER-ENTERED OBSERVATIONAL COMPARISON — NOT INDEPENDENTLY VERIFIED',metric:p.metric,unit:p.metric==='inquiries-per-week'?'inquiries/week':p.metric==='conversion-rate'?'percentage points':'minutes',before,after,absoluteChange:after-before,relativeChange:before!==0?(after-before)/before*100:null,baselineDays:days(p.baseline),followupDays:days(p.followup),input:p,limitation:'Evidence references supplied by operator; not inspected by this calculator. Comparison is descriptive, not causal.'};
}
return {tasks,validatePilot,pilotSummary,practice,impact};
});
