const {createHash}=require('node:crypto');
const types={
 companies:{properties:['name','domain','industry','city','country','hs_lastmodifieddate'],associations:['deals','contacts']},
 contacts:{properties:['firstname','lastname','jobtitle','lastmodifieddate'],associations:['companies','deals']},
 deals:{properties:['dealname','dealstage','amount','closedate','hs_lastmodifieddate'],associations:['companies','contacts']}
};
const sha=v=>createHash('sha256').update(v).digest('hex');
function ownerToken(req){return String(req.headers.cookie||'').match(/(?:^|;\s*)__Host-ztp-owner=([a-f0-9]{64})(?:;|$)/)?.[1]}
function mapRecord(type,row){
 if(!row||!/^\d{1,30}$/.test(String(row.id)))throw Error('Invalid CRM ID');
 const fields={};for(const k of types[type].properties){const v=row.properties?.[k];if(typeof v==='string'||typeof v==='number')fields[k]=String(v).slice(0,500)}
 const associations={};for(const k of types[type].associations)associations[k]=(row.associations?.[k]?.results||[]).map(x=>String(x.id)).filter(x=>/^\d{1,30}$/.test(x));
 return {provider:'HubSpot',object:type,externalId:String(row.id),key:'hubspot:'+type+':'+row.id,updatedAt:row.updatedAt||null,fields,associations}
}
async function page(token,type,cursor,fetcher=fetch){
 if(!Object.hasOwn(types,type)||cursor!==undefined&&!/^\d{1,30}$/.test(cursor))throw Error('Invalid object or cursor');
 const url=new URL('https://api.hubapi.com/crm/v3/objects/'+type);url.searchParams.set('limit','50');url.searchParams.set('properties',types[type].properties.join(','));url.searchParams.set('associations',types[type].associations.join(','));if(cursor)url.searchParams.set('after',cursor);
 const r=await fetcher(url,{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(12000),redirect:'error'});
 if(!r.ok){const e=Error(r.status===429?'Provider rate limit. Retry later.':r.status===401||r.status===403?'CRM authorization or scope missing.':'CRM provider unavailable.');e.status=r.status===429?429:r.status===401||r.status===403?403:502;throw e;}
 const b=await r.json();if(!Array.isArray(b.results))throw Error('Invalid CRM response');
 const map=new Map();for(const row of b.results){const mapped=mapRecord(type,row);map.set(mapped.key,mapped)}
 const next=b.paging?.next?.after;
 return {records:[...map.values()],next:next===undefined?null:String(next),source:'Authorized HubSpot read-only page',syncedAt:new Date().toISOString()}
}
function makeHandler(getSql,env=process.env,fetcher=fetch){return async(req,res)=>{
 const send=(s,x)=>res.status(s).json(x);res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
 if(req.method==='POST'&&(req.headers.origin!=='https://'+req.headers.host||!String(req.headers['content-type']||'').startsWith('application/json')))return send(403,{error:'Invalid origin'});
 const t=ownerToken(req);if(!t)return send(401,{error:'Owner login required'});if(!env.ZTP_DATABASE_URL)return send(503,{error:'Workspace unavailable'});
 try{const sql=getSql(env.ZTP_DATABASE_URL);if(!(await sql`SELECT digest FROM ztp_sessions WHERE digest=${sha(t)} AND expires_at>now()`).length)return send(401,{error:'Owner session expired'});
 if(req.method==='GET')return send(200,{provider:'HubSpot',configured:!!env.ZTP_HUBSPOT_TOKEN,mode:'read-only authorized snapshot; no remote writes'});
 if(!env.ZTP_HUBSPOT_TOKEN)return send(503,{error:'Connect an authorized HubSpot private app read-only token in Vercel settings.'});
 let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};}catch{return send(400,{error:'Invalid JSON'})}
 if(!b||!Object.hasOwn(types,b.type)||b.cursor!==undefined&&!/^\d{1,30}$/.test(b.cursor))return send(400,{error:'Invalid object or cursor'});
 if(b.verify!==undefined&&typeof b.verify!=='boolean')return send(400,{error:'Invalid verification flag'});
 const result=await page(env.ZTP_HUBSPOT_TOKEN,b.type,b.cursor,fetcher);return send(200,b.verify?{recordCount:result.records.length,next:result.next,syncedAt:result.syncedAt,source:result.source}:result)
 }catch(e){return send(e.status||502,{error:e.status?e.message:'CRM request failed. No remote mutation occurred.'})}
}}
module.exports=makeHandler(url=>require('@neondatabase/serverless').neon(url));module.exports.makeHandler=makeHandler;module.exports.page=page;module.exports.mapRecord=mapRecord;
