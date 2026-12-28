'use strict';
const $=id=>document.getElementById(id);let rows=new Map(),cursor=null,object='companies',started=false;
const status=x=>$('status').textContent=x;
async function read(){
 const res=await fetch('/api/crm');const b=await res.json();if(!res.ok)throw Error(b.error);
 status(b.configured?'Authorized connector configured; fetch a page to test access.':'Not connected — free authorized test workspace token required.');$('panel').hidden=!b.configured;$('snapshot-panel').hidden=!b.configured
}
function render(){
 $('count').textContent=rows.size+' unique mapped records in this snapshot';$('next').disabled=!cursor;$('export').disabled=!rows.size;$('records').replaceChildren();
 for(const r of [...rows.values()].slice(0,100)){const div=document.createElement('div');div.className='record';div.textContent=r.key+' · '+Object.entries(r.fields).map(([k,v])=>k+': '+v).join(' · ');$('records').append(div)}
}
async function fetchPage(fresh){try{status('Fetching read-only page…');$('sync').disabled=true;$('next').disabled=true;if(fresh){object=$('object').value;rows=new Map();cursor=null;started=true}
 if(!started)throw Error('Fetch first page');const req=await fetch('/api/crm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:object,...(cursor&&!fresh?{cursor}:{})})});const b=await req.json();if(!req.ok)throw Error(b.error);for(const r of b.records)rows.set(r.key,r);cursor=b.next;status('Page fetched '+b.syncedAt+' — read only.');render()
 }catch(e){status(e.message);render()}finally{$('sync').disabled=false}}
$('sync').onclick=()=>fetchPage(true);$('next').onclick=()=>fetchPage(false);$('object').onchange=()=>{rows.clear();cursor=null;started=false;render();};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({provider:'HubSpot',object,mode:'read-only snapshot',partial:!!cursor,records:[...rows.values()]},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hubspot-'+object+'-snapshot.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let receipt=null;
async function verify(){
 $('verify').disabled=true;$('export-receipt').disabled=true;$('verify-results').replaceChildren();$('verify-status').textContent='Checking authorized read scopes…';receipt=null;
 const checks=[];for(const type of ['companies','contacts','deals']){
  const item={object:type,pages:0,records:0,status:'Not verified',paging:'Not tested'};
  try{
   let cursor=null;for(let i=0;i<2;i++){
    const req=await fetch('/api/crm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,verify:true,...(cursor?{cursor}:{})})});
    const b=await req.json();if(!req.ok)throw Error(b.error);
    if(!Number.isInteger(b.recordCount)||b.recordCount<0||b.recordCount>50||b.next!==null&&!/^\d{1,30}$/.test(b.next))throw Error('Invalid verification response');
    item.pages++;item.records+=b.recordCount;item.checkedAt=b.syncedAt;const previous=cursor;cursor=b.next;if(cursor&&cursor===previous)throw Error('Provider repeated the pagination cursor');if(!cursor)break;
   }
   item.status='Read verified';item.paging=item.pages===2?(cursor?'Two pages read; more available':'Two pages read; end reached'):'Single page; no next cursor';
  }catch(e){item.status='Not verified';item.error=String(e.message).slice(0,150)}
  checks.push(item);const p=document.createElement('p');p.className='record';p.textContent=type+' · '+item.status+' · '+item.pages+' page(s), '+item.records+' mapped record(s) · '+item.paging+(item.error?' · '+item.error:'');$('verify-results').append(p);
 }
 const verified=checks.filter(x=>x.status==='Read verified').length;
 receipt={schema:'ztp-hubspot-read-verification-v1',provider:'HubSpot',mode:'Read only, at most two pages per object',verifiedAt:new Date().toISOString(),verified,checks,limitation:'Read scope only; empty lists are valid. Not a full sync, adoption or customer impact proof.'};
 $('verify-status').textContent=verified+' / 3 read scopes verified. '+(verified===3?'Live read access confirmed for all three objects.':'Connection verification incomplete; review errors.');$('verify').disabled=false;$('export-receipt').disabled=false;
}
$('verify').onclick=verify;$('export-receipt').onclick=()=>{if(!receipt)return;const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='hubspot-read-verification-receipt.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
read().catch(e=>status(e.message));
