/* Local-only encrypted vault. Never transmits records. AES-GCM authentication covers contents. */
const Vault=(()=>{
  const encoder=new TextEncoder(),decoder=new TextDecoder(), name="ztp-encrypted-v3", store="archive";
  let handle=null,secret=null,salt=null,records=[];
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  const bytes=b=>Array.from(new Uint8Array(b));
  function open(){return new Promise((res,rej)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore(store);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(Error("Cannot open local encrypted storage."));});}
  async function op(mode,fn){const db=handle||(handle=await open());return new Promise((res,rej)=>{const tx=db.transaction(store,mode),r=fn(tx.objectStore(store));tx.oncomplete=()=>res(r.result);tx.onerror=()=>rej(Error("Vault storage operation failed."));tx.onabort=tx.onerror;});}
  async function key(pass,s){const material=await crypto.subtle.importKey("raw",encoder.encode(pass),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
  async function exists(){return !!(await op("readonly",s=>s.get("vault")));}
  async function write(next){if(!secret)throw Error("Unlock the vault first.");const iv=random(12);const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:encoder.encode("ztp-vault-1")},secret,encoder.encode(JSON.stringify(next)));await op("readwrite",s=>s.put({version:1,salt:bytes(salt),iv:bytes(iv),cipher:encrypted},"vault"));records=next;}
  async function unlock(pass){if(pass.length<12)throw Error("Use a passphrase of at least 12 characters.");
    const blob=await op("readonly",s=>s.get("vault"));if(!blob){salt=random(16);secret=await key(pass,salt);try{await write([]);}catch(err){lock();throw err;}return;}
    try{const nextSalt=new Uint8Array(blob.salt),k=await key(pass,nextSalt),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(blob.iv),additionalData:encoder.encode("ztp-vault-1")},k,blob.cipher);const parsed=JSON.parse(decoder.decode(plain));if(!Array.isArray(parsed))throw Error();records=parsed;secret=k;salt=nextSalt;}catch{lock();throw Error("Incorrect passphrase or damaged encrypted archive.");}
  }
  function lock(){secret=null;records=[];salt=null;}
  async function add(meta,file){if(!secret)throw Error("Unlock the vault first.");if(!String(meta.title||"").trim())throw Error("Enter a descriptive title.");
    let attachment=null;if(file){if(!/\.(pdf|png|jpe?g|webp|txt|csv|json)$/i.test(file.name))throw Error("Unsupported file extension.");if(file.size>5*1024*1024)throw Error("Maximum file size is 5 MB.");const raw=new Uint8Array(await file.arrayBuffer());let data="";for(let i=0;i<raw.length;i+=8192)data+=String.fromCharCode(...raw.subarray(i,i+8192));attachment={name:file.name,data:btoa(data),size:file.size};}
    const item={...meta,id:crypto.randomUUID(),added:new Date().toISOString(),attachment};await write([...records,item]);}
  async function remove(id){await write(records.filter(r=>r.id!==id));}
  async function backup(){if(!secret)throw Error("Unlock first.");const b=await op("readonly",s=>s.get("vault"));return JSON.stringify({...b,cipher:bytes(b.cipher)});}
  async function restore(file,pass){if(await exists())throw Error("Delete the existing archive before restoring another one. Back it up first.");if(file.size>40*1024*1024)throw Error("Backup exceeds 40 MB.");let b;try{b=JSON.parse(await file.text());if(b.version!==1||b.salt.length!==16||b.iv.length!==12||!Array.isArray(b.cipher))throw Error();const k=await key(pass,new Uint8Array(b.salt));const cipher=new Uint8Array(b.cipher).buffer;const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(b.iv),additionalData:encoder.encode("ztp-vault-1")},k,cipher);if(!Array.isArray(JSON.parse(decoder.decode(raw))))throw Error();await op("readwrite",s=>s.put({...b,cipher},"vault"));}catch{throw Error("Could not authenticate this backup with that passphrase.");}}
  async function erase(){await op("readwrite",s=>s.delete("vault"));lock();}
  return {exists,unlock,lock,add,remove,backup,restore,erase,get unlocked(){return !!secret},get items(){return records.slice()}};
})();
let vaultTimer;
function lockVaultOnRoute(){clearTimeout(vaultTimer);Vault.lock();}
function downloadText(name,content,type="text/plain"){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const evidenceCategories=["Prospect research","LinkedIn outreach","Positive responses","Discovery meeting","Commercial proposal","Payment confirmation","Website delivery","Client feedback","Private prospect record","Private notes"];
async function vaultPage(){
  main.innerHTML=title("Evidence, under lock","This device only · access with your own passphrase. No files go to the server. Public historical claims remain owner-reported.")+'<div id="vault"></div>';
  const display=$("#vault");let exists;try{exists=await Vault.exists();}catch(err){display.textContent=err.message;return;}if(!display.isConnected)return;
  function expiry(){clearTimeout(vaultTimer);vaultTimer=setTimeout(()=>{Vault.lock();if(location.hash==="#vault")vaultPage();},5*60*1000);}
  function fail(err){notify(err.message);}
  function draw(){
    if(!Vault.unlocked){
      display.innerHTML='<div class="vault-locked"><div><small>LOCAL AES-256-GCM ENCRYPTION</small><h2>'+ (exists?"Unlock archive":"Create your archive")+'</h2><p>Choose a long, unique passphrase. There is no reset or account recovery; loss of the passphrase means loss of access. Back up the encrypted archive before clearing browser data.</p><form id="unlock"><label>Passphrase<input name="pass" type="password" minlength="12" required autocomplete="current-password"></label><button>'+ (exists?"Unlock":"Create vault")+'</button></form><details><summary>Restore encrypted backup</summary><form id="restore"><label>Backup JSON<input type="file" name="backup" accept=".json" required></label><label>Original passphrase<input name="pass" type="password" required minlength="12"></label><button>Restore</button></form></details></div><div class="vault-symbol" aria-hidden="true"><span></span><span></span><span></span><b>LOCKED</b></div></div>';
      $("#unlock").onsubmit=async ev=>{ev.preventDefault();const f=ev.target;f.querySelector("button").disabled=true;try{await Vault.unlock(f.elements.pass.value);exists=true;if(!display.isConnected){Vault.lock();return;}draw();expiry();}catch(err){fail(err);f.querySelector("button").disabled=false;}};
      $("#restore").onsubmit=async ev=>{ev.preventDefault();try{await Vault.restore(ev.target.elements.backup.files[0],ev.target.elements.pass.value);notify("Encrypted archive restored. Unlock to inspect.");exists=true;draw();}catch(err){fail(err);}};
      return;
    }
    const items=Vault.items,covered=new Set(items.filter(x=>x.attachment).map(x=>x.category));
    display.innerHTML='<div class="row"><strong>Unlocked · auto-lock after 5 minutes</strong><button id="lock">Lock now</button><button id="backup-vault">Encrypted backup</button></div><section class="v3-ledger"><h2>Evidence coverage</h2><div class="v3-count">'+evidenceCategories.slice(0,8).filter(x=>covered.has(x)).length+' / 8</div><p>Files attached locally, not independent verification. No auto-publication.</p><div class="grid">'+evidenceCategories.slice(0,8).map(x=>'<article><strong>'+e(x)+'</strong><br>'+ (covered.has(x)?"Attached locally":"Not supplied")+'</article>').join("")+'</div></section><form id="attach" class="v3-form"><h2>Add a redacted record</h2><div class="grid">'+input("title","","Title","text","required")+select("category",evidenceCategories)+input("date","","Document date","date")+'<label>File (optional, max 5 MB)<input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.json"></label></div><label>Notes<textarea name="notes" rows="3"></textarea></label><label><input type="checkbox" name="redacted" required> I have removed sensitive identifiers not needed for this record.</label><button>Add securely</button></form><section><h2>Private records</h2>'+ (items.length?items.map((x,i)=>'<article><b>'+e(x.title)+'</b> · '+e(x.category)+' · '+e(x.date||"Date not supplied")+'<p>'+e(x.notes||"")+'</p><small>Added '+e(x.added)+'</small><div class="row">'+ (x.attachment?'<button data-download="'+i+'">Download '+e(x.attachment.name)+'</button>':'')+'<button data-delete="'+i+'">Remove</button></div></article>').join(""):'<p>No private records yet.</p>')+'</section><details><summary>Delete encrypted archive</summary><p>This deletes local vault data, not any exported backup. Browser storage is not guaranteed forensic deletion.</p><button id="erase">Delete local vault</button></details>';
    $("#lock").onclick=()=>{Vault.lock();clearTimeout(vaultTimer);draw();};
    $("#backup-vault").onclick=async()=>{try{downloadText("zero-to-pipeline-encrypted-backup.json",await Vault.backup(),"application/json");}catch(err){fail(err);}};
    $("#attach").onsubmit=async ev=>{ev.preventDefault();const f=ev.target,b=f.querySelector("button");b.disabled=true;try{const v=values(f);await Vault.add({title:v.title,category:v.category,date:v.date,notes:v.notes},f.elements.file.files[0]);notify("Record encrypted and stored locally.");expiry();draw();}catch(err){fail(err);b.disabled=false;}};
    display.querySelectorAll("[data-download]").forEach(b=>b.onclick=()=>{const a=items[+b.dataset.download].attachment;downloadText(a.name,Uint8Array.from(atob(a.data),c=>c.charCodeAt(0)),"application/octet-stream");expiry();});
    display.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("Remove this local evidence record?"))try{await Vault.remove(items[+b.dataset.delete].id);draw();}catch(err){fail(err);}});
    $("#erase").onclick=async()=>{if(confirm("Delete the entire local encrypted vault? This cannot be undone without a backup."))try{await Vault.erase();exists=false;draw();}catch(err){fail(err);}};
  }
  draw();
}
