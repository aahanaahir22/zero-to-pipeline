const {createHash}=require('node:crypto');
const sha=v=>createHash('sha256').update(v).digest('hex');
const queryObjects={Account:"SELECT Id FROM Account WHERE Name LIKE 'PORTFOLIO PRACTICE %' LIMIT 200",Lead:"SELECT Id FROM Lead WHERE Company LIKE 'PORTFOLIO PRACTICE %' LIMIT 200",Contact:"SELECT Id FROM Contact WHERE Account.Name LIKE 'PORTFOLIO PRACTICE %' LIMIT 200",Opportunity:"SELECT Id FROM Opportunity WHERE Name LIKE 'PORTFOLIO PRACTICE %' LIMIT 200"};
function config(env){
 if(!env.ZTP_SF_INSTANCE_URL||!env.ZTP_SF_TOKEN||!env.ZTP_SF_ORG_ID||!env.ZTP_SF_API_VERSION)return null;
 let u;try{u=new URL(env.ZTP_SF_INSTANCE_URL)}catch{return null}
 if(u.protocol!=='https:'||!u.hostname.endsWith('.my.salesforce.com')||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||!/^00D[a-zA-Z0-9]{12}(?:[a-zA-Z0-9]{3})?$/.test(env.ZTP_SF_ORG_ID)||!/^v\d{2,3}\.0$/.test(env.ZTP_SF_API_VERSION))return null;
 return {origin:u.origin,token:env.ZTP_SF_TOKEN,org:env.ZTP_SF_ORG_ID,version:env.ZTP_SF_API_VERSION};
}
async function query(c,soql,fetcher){
 const url=new URL('/services/data/'+c.version+'/query',c.origin);url.searchParams.set('q',soql);
 const r=await fetcher(url,{headers:{Authorization:'Bearer '+c.token,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok){const e=Error(r.status===401||r.status===403?'Authorization or scope missing':r.status===429?'Provider rate limit':'Salesforce request failed');e.status=r.status===429?429:r.status===401||r.status===403?403:502;throw e}
 const body=await r.json();if(!body||!Array.isArray(body.records)||!Number.isInteger(body.totalSize)||body.totalSize<0)throw Error('Malformed Salesforce response');
 return body;
}
async function verify(env,fetcher=fetch){
 const c=config(env);if(!c){const e=Error('Authorized test org configuration missing');e.status=503;throw e}
 const org=await query(c,'SELECT Id, IsSandbox, OrganizationType FROM Organization LIMIT 1',fetcher),record=org.records[0];
 if(!record||record.Id?.slice(0,15)!==c.org.slice(0,15)||!(record.IsSandbox===true||record.OrganizationType==='Developer Edition')){const e=Error('The configured org is not the approved sandbox or Developer Edition');e.status=403;throw e}
 const results=await Promise.all(Object.entries(queryObjects).map(async([object,soql])=>{try{const b=await query(c,soql,fetcher);return {object,status:'read verified',practiceRecords:b.records.length,moreAvailable:b.done===false}}catch(e){return {object,status:'not verified',error:e.status?e.message:'Invalid provider result'}}}));
 return {schema:'salesforce-test-read-receipt-v1',mode:'read-only practice-prefix SOQL',environment:record.IsSandbox?'sandbox':'Developer Edition',verifiedAt:new Date().toISOString(),verified:results.filter(x=>x.status==='read verified').length,checks:results,limitation:'Practice-prefixed records only; zero matches is valid read access. No writes or lead conversion performed.'};
}
function makeHandler(getSql,env=process.env,fetcher=fetch){return async(req,res)=>{
 res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Robots-Tag','noindex, nofollow');
 const send=(s,x)=>res.status(s).json(x);
 if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
 if(req.method==='POST'&&(req.headers.origin!=='https://'+req.headers.host||!String(req.headers['content-type']||'').startsWith('application/json')))return send(403,{error:'Invalid origin'});
 const key=String(req.headers.cookie||'').match(/(?:^|;\s*)__Host-ztp-owner=([a-f0-9]{64})(?:;|$)/)?.[1];if(!key)return send(401,{error:'Owner login required'});
 if(!env.ZTP_DATABASE_URL)return send(503,{error:'Workspace unavailable'});
 try{const sql=getSql(env.ZTP_DATABASE_URL);if(!(await sql`SELECT digest FROM ztp_sessions WHERE digest=${sha(key)} AND expires_at>now()`).length)return send(401,{error:'Owner session expired'});if(req.method==='GET')return send(200,{configured:!!config(env),provider:'Salesforce',mode:'read-only test org'});return send(200,await verify(env,fetcher))}
 catch(e){return send(e.status||502,{error:e.status?e.message:'Verification failed; no remote changes'})}
}}
module.exports=makeHandler(url=>require('@neondatabase/serverless').neon(url));module.exports.verify=verify;module.exports.config=config;module.exports.makeHandler=makeHandler;
