(function(root,factory){const lib=factory();if(typeof module==='object')module.exports=lib;else root.Campaign02=lib})(globalThis,function(){
'use strict';
const segments={
 distribution:['Commercial Director / Head of Digital Sales','Could recurring buyer enquiries, availability questions and order handoffs be consolidated?','Trade catalogue and quote-request workflow that complements existing systems.'],
 import:['Export Sales Director / Commercial Manager','Could bulk enquiries, product specifications and cross-border quote handoffs be simplified?','Structured catalogue, RFQ and commercial follow-up workflow.'],
 manufacturer:['Head of B2B Sales / Export Manager','Could trade product information and distributor enquiries be organized more efficiently?','Product-specification catalogue with distributor inquiry routing.'],
 'food sector (verify)':['Commercial Lead (confirm responsibility)','Is this organization a B2B food seller with a recurring quote or catalogue workflow?','Research first; do not pitch until fit is established.'],
 seafood:['Commercial Director / Wholesale Sales Manager','Could product grades, pack sizes, availability and delivery conditions be clearer during trade enquiries?','Seafood trade catalogue with structured RFQs for availability and pack sizes.']
};
const regions={US:'United States',UK:'United Kingdom',UAE:'United Arab Emirates',SG:'Singapore'};
const status=['Unassigned','Assigned','Contacted','Replied','Qualified meeting','Proposal','Won','Lost'];
const lostReasons=['No fit','No budget','No authority','No urgency','Existing vendor','No response','Other'];
const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const num=x=>x!==''&&x!==null&&x!==undefined&&Number.isFinite(Number(x))&&Number(x)>=0;
const money=x=>num(x)?Number(x):null;
function expand(raw){return raw.map(([id,region,name,location,segment,observation,source,score,arm,checked,origin,website,role])=>({id,region,name,location,segment,observation,source,score,arm,role:role||segments[segment][0],pain:segments[segment][1],value:segments[segment][2],reason:score===50?'Directory listing only; confirm sector, trade workflow and fit before outreach.':`30 sector fit + ${score-50} source detail + 20 proposed workflow fit + 0 validated need/budget/authority. Research priority, not likelihood of closing.`,intent:'No confirmed purchase intent. Validate need, current systems, budget, authority and timing.',checked:checked||'2026-12-22',origin:origin||'Existing repository: not rechecked',website:website||''}))}
function blank(account){return {id:account.id,arm:account.arm,assigned:'',contacted:'',positive:'',positiveDate:'',meeting:'',meetingDate:'',observed:'',won:'',closed:'',revenue:'',messages:'',stage:'Unassigned',value:'',probability:'',loss:''}}
function validate(row,accounts){const known=accounts.find(x=>x.id===row.id);if(!known||row.arm!==known.arm)throw Error('Unknown account or altered assignment: '+row.id);
 for(const k of ['assigned','contacted','closed','positiveDate','meetingDate','observed'])if(row[k]!==''&&!day(row[k]))throw Error(row.id+': invalid date '+k);
 if(row.contacted&&(!row.assigned||row.contacted<row.assigned))throw Error(row.id+': contact must follow assignment');
 for(const [key,date] of [['positive','positiveDate'],['meeting','meetingDate']]){if(row[key]==='1'&&!row[date])throw Error(row.id+': date required for '+key);if(row[date]&&(row[key]!=='1'||!row.contacted||row[date]<row.contacted))throw Error(row.id+': invalid event date for '+key)}
 if(row.observed&&(!row.contacted||row.observed<row.contacted||[row.positiveDate,row.meetingDate,row.closed].some(d=>d&&d>row.observed)))throw Error(row.id+': observed through date must cover all logged events');
 if(row.closed&&(!row.contacted||row.closed<row.contacted))throw Error(row.id+': close must follow contact');
 for(const k of ['positive','meeting','won'])if(!['','0','1'].includes(row[k]))throw Error(row.id+': invalid '+k);
 if(!status.includes(row.stage))throw Error(row.id+': invalid stage');
 if(row.stage!=='Unassigned'&&!row.assigned)throw Error(row.id+': enter assignment date');
 if(row.stage!=='Unassigned'&&row.stage!=='Assigned'&&!row.contacted)throw Error(row.id+': enter first contact date');
 if(row.contacted&&['Unassigned','Assigned'].includes(row.stage))throw Error(row.id+': select contacted or later stage');
 if(row.stage==='Unassigned'&&row.assigned)throw Error(row.id+': choose Assigned or later stage');
 if(!row.contacted&&[row.positive,row.positiveDate,row.meeting,row.meetingDate,row.observed,row.won,row.messages,row.revenue,row.closed].some(v=>v!==''))throw Error(row.id+': no recorded outcomes before contact');
 for(const k of ['messages','revenue','value','probability'])if(row[k]!==''&&!num(row[k]))throw Error(row.id+': invalid '+k);
 if(row.messages!==''&&!Number.isInteger(+row.messages))throw Error(row.id+': messages must be an integer');
 if(+row.probability>100)throw Error(row.id+': probability must be 0–100');
 if(row.stage==='Won'&&(!row.closed||row.won!=='1'||row.revenue===''||+row.revenue<=0))throw Error(row.id+': won requires close date, won=1 and positive collected revenue');
 if(row.won==='1'&&row.stage!=='Won')throw Error(row.id+': won=1 requires Won stage');
 if(row.revenue!==''&&+row.revenue>0&&row.stage!=='Won')throw Error(row.id+': collected revenue requires Won stage');
 if(row.stage==='Lost'&&(!row.closed||row.won!=='0'||!lostReasons.includes(row.loss)))throw Error(row.id+': lost requires date, won=0 and reason');
 if(row.loss!==''&&row.stage!=='Lost')throw Error(row.id+': loss reason requires Lost stage');
 if(row.closed&&!['Won','Lost'].includes(row.stage))throw Error(row.id+': close requires Won or Lost stage');
 return row;
}
function parseBackup(input,accounts){const data=JSON.parse(input);if(data.version!==1||!Array.isArray(data.rows))throw Error('Expected version 1 campaign backup.');const seen=new Set(),keys=Object.keys(blank(accounts[0]));return data.rows.map(raw=>{if(!raw||typeof raw!=='object'||Object.keys(raw).some(k=>!keys.includes(k))||keys.some(k=>typeof raw[k]!=='string'))throw Error('Unexpected or missing field; import a campaign backup only.');if(seen.has(raw.id))throw Error('Duplicate account '+raw.id);seen.add(raw.id);return validate(raw,accounts)})}
function stats(rows,costs={}){const contacts=rows.filter(r=>r.contacted),assigned=rows.filter(r=>r.assigned),wins=rows.filter(r=>r.stage==='Won'),losses=rows.filter(r=>r.stage==='Lost');
 const rev=wins.reduce((a,r)=>a+(+r.revenue),0),open=rows.filter(r=>['Qualified meeting','Proposal'].includes(r.stage)),completeOpen=open.every(r=>num(r.value)&&num(r.probability)),weighted=open.length&&completeOpen?open.reduce((a,r)=>a+(+r.value)*(+r.probability)/100,0):null;
 const covered=k=>contacts.filter(r=>r[k]!=='').length,positive=contacts.filter(r=>r.positive==='1').length,meetings=contacts.filter(r=>r.meeting==='1').length;
 const acquisition=money(costs.acquisition),delivery=money(costs.delivery),hours=money(costs.hours);
 return {assigned:assigned.length,contacted:contacts.length,positive,meetings,won:wins.length,lost:losses.length,revenue:rev,positiveKnown:covered('positive'),meetingKnown:covered('meeting'),positiveRate:contacts.length&&covered('positive')===contacts.length?positive/contacts.length:null,meetingRate:contacts.length&&covered('meeting')===contacts.length?meetings/contacts.length:null,cac:wins.length&&acquisition!==null?acquisition/wins.length:null,grossMargin:rev>0&&delivery!==null?(rev-delivery)/rev:null,productivity:hours>0?meetings/hours:null,weighted,open:open.length,losses:lostReasons.map(reason=>[reason,losses.filter(x=>x.loss===reason).length]).filter(x=>x[1])};
}
function experimentRows(rows,asOf){return rows.filter(r=>r.assigned&&(!asOf||r.assigned<=asOf)).map(r=>{const cutoff=new Date(Date.parse(r.assigned)+14*864e5).toISOString().slice(0,10),mature=!!r.observed&&r.observed>=cutoff&&(!asOf||asOf>=cutoff);const event=(flag,date)=>flag==='1'&&date<=cutoff&&(!asOf||date<=asOf)?'1':mature&&flag!==''?'0':'';const won=event(r.won,r.closed);return {id:r.id,arm:r.arm,assigned:r.assigned,positive:event(r.positive,r.positiveDate),meeting:event(r.meeting,r.meetingDate),won,revenue:won==='1'?r.revenue:won==='0'?'0':'',messages:mature?r.messages:''}})}
function csv(rows,columns){const quote=v=>{let s=String(v??'');if(/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};return [columns.map(quote).join(','),...rows.map(r=>columns.map(k=>quote(r[k])).join(','))].join('\r\n')}
function experimentCsv(rows,asOf){return ['account_id,arm,assigned_date,positive,meeting,won,revenue_usd,messages',...experimentRows(rows,asOf).map(r=>[r.id,r.arm,r.assigned,r.positive,r.meeting,r.won,r.revenue,r.messages].join(','))].join('\n')}
function pitch(account,arm=account.arm){
 const intro=`Hi [role/contact], I’m Aahana, a developer who builds B2B commerce workflows.`;
 const ask='Would a short 15-minute conversation be useful? If not relevant, no worries.';
 if(arm==='A')return `${intro} I build responsive trade websites, product catalogues and RFQ workflows for distributors and manufacturers. I’d be happy to show a relevant example. ${ask}`;
 return `${intro} I came across ${account.name}: ${account.observation} ${account.pain} If that is a current priority, I could share a small concept for a ${account.value.charAt(0).toLowerCase()+account.value.slice(1)} ${ask}`;
}
return {expand,blank,validate,parseBackup,stats,experimentRows,experimentCsv,csv,pitch,regions,status,lostReasons};
});
