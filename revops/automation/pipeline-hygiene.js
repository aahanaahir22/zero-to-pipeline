// Code node logic. No outgoing messages/tasks, no credential reads.
function calculate(d){
 if(d.schema!=='commercial-training-v1'||d.classification!=='SYNTHETIC PRACTICE ONLY'||!Array.isArray(d.opportunities))throw Error('Expected synthetic training snapshot');
 const ids=new Set();for(const r of d.opportunities){if(r.provenance!=='synthetic'||!r.opportunity_id.startsWith('PRACTICE-')||ids.has(r.opportunity_id)||!Number.isFinite(r.amount_usd)||!Number.isFinite(r.probability))throw Error('Invalid or duplicate opportunity');ids.add(r.opportunity_id)}
 const open=d.opportunities.filter(x=>x.outcome==='open');return {classification:d.classification,as_of:d.as_of,records:d.opportunities.length,open_pipeline_usd:open.reduce((n,x)=>n+x.amount_usd,0),weighted_pipeline_usd:open.reduce((n,x)=>n+x.amount_usd*x.probability,0),suggestions:open.filter(x=>(Date.parse(d.as_of)-Date.parse(x.last_activity))/864e5>14).map(x=>({id:x.opportunity_id,action:'Review qualification and define next step'})),external_writes:0};
}
if(typeof module==='object')module.exports=calculate;
