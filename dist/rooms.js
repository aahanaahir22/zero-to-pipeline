'use strict';
const $=id=>document.getElementById(id);
let current=null,owner=false,roomId='';
const status=t=>$('status').textContent=t;
async function post(action,data={}){
 const r=await fetch('/api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})});
 const b=await r.json();if(!r.ok)throw Error(b.error||'Request failed');return b
}
const formData=f=>Object.fromEntries(new FormData(f));
async function run(fn){try{status('Working…');await fn();status('Ready.')}catch(e){status(e.message||'Request failed.')}}
function download(file){const bytes=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=file.name.replace(/[\\/]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function list(){const result=await post('list'),s=$('room-select');s.replaceChildren(new Option('Choose…',''));for(const r of result.rooms)s.append(new Option(r.title+' — rev '+r.revision,r.id));s.value=roomId}
async function read(){
 const data=await post('read',owner&&roomId?{roomId}:{});current=data.room;roomId=current.id;$('room').hidden=false;$('room-title').textContent=current.title;$('revision').textContent='Revision '+current.revision+' · '+(current.approved_revision===current.revision?'Approved':'Awaiting approval')+' · '+data.role;
 for(const k of ['scope','milestones','proposal']){$(k).textContent=current[k]||'Not yet provided.';$('revise').elements[k].value=current[k]}
 $('revise').hidden=data.role!=='seller';$('attach').hidden=data.role!=='seller';$('approve').hidden=!(data.role==='reviewer'||data.admin)||current.approved_revision===current.revision;$('logout').hidden=data.admin;
 $('docs').replaceChildren();for(const doc of data.documents){const row=document.createElement('div');row.className='record';const text=document.createElement('span');text.textContent=doc.name+' (revision '+doc.revision+', '+doc.size+' bytes) ';const btn=document.createElement('button');btn.className='button';btn.textContent='Download PDF';btn.onclick=()=>run(async()=>download(await post('download',{roomId,id:doc.id})));row.append(text,btn);$('docs').append(row)}
 $('events').replaceChildren();for(const e of data.events){const row=document.createElement('div');row.className='record';row.textContent=e.member_label+' · '+e.kind+' · revision '+e.revision+' — '+e.body;$('events').append(row)}
}
async function init(){const r=await fetch('/api/rooms'),data=await r.json();if(!r.ok)throw Error(data.error);owner=data.owner;$('entry').hidden=owner||!!data.member;$('owner').hidden=!owner;if(owner)await list();if(data.member&&!owner)await read()}
$('join').onsubmit=e=>{e.preventDefault();run(async()=>{await post('join',formData(e.target));e.target.reset();await init()})};
$('create').onsubmit=e=>{e.preventDefault();run(async()=>{const r=await post('create',formData(e.target));roomId=r.id;await list();await read();e.target.reset()})};
$('open-room').onclick=()=>run(async()=>{roomId=$('room-select').value;if(!roomId)throw Error('Select a room.');await read()});
$('invite').onsubmit=e=>{e.preventDefault();run(async()=>{if(!roomId)throw Error('Open a room first.');const r=await post('invite',{roomId,...formData(e.target)});$('invite-output').textContent='Share privately with your intended recipient: '+r.invite;})};
$('revoke').onclick=()=>{if(roomId&&confirm('Revoke all buyer sessions and unused invitation codes for the selected room?'))run(async()=>{await post('revoke',{roomId});$('invite-output').textContent='All buyer room sessions and unused codes revoked.'})};
$('revise').onsubmit=e=>{e.preventDefault();run(async()=>{await post('revise',{roomId,revision:current.revision,...formData(e.target)});await read()})};
$('approve').onclick=()=>run(async()=>{await post('approve',{roomId,revision:current.revision});await read()});
$('feedback').onsubmit=e=>{e.preventDefault();run(async()=>{await post('feedback',{roomId,revision:current.revision,...formData(e.target)});e.target.reset();await read()})};
$('attach').onsubmit=e=>{e.preventDefault();run(async()=>{const file=e.target.elements.file.files[0];if(!file||file.size>1048576)throw Error('Choose a PDF up to 1 MiB.');const arr=new Uint8Array(await file.arrayBuffer());let str='';for(let i=0;i<arr.length;i+=8192)str+=String.fromCharCode(...arr.slice(i,i+8192));await post('attach',{roomId,revision:current.revision,name:file.name,data:btoa(str)});e.target.reset();await read()})};
$('logout').onclick=()=>run(async()=>{await post('logout');location.reload()});
run(init);
