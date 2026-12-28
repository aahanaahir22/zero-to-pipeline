'use strict';
const $=id=>document.getElementById(id);let rows=new Map(),cursor=null,object='companies',started=false;
const status=x=>$('status').textContent=x;
async function read(){
 const res=await fetch('/api/crm');const b=await res.json();if(!res.ok)throw Error(b.error);
 status(b.configured?'Authorized connector configured; fetch a page to test access.':'Not connected — free authorized test workspace token required.');$('panel').hidden=!b.configured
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
read().catch(e=>status(e.message));
