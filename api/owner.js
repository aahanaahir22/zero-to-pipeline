const { createHash, randomBytes, timingSafeEqual, randomUUID } = require('node:crypto');
const sha = v => createHash('sha256').update(v).digest('hex');
const equal = (a,b) => typeof a==='string' && typeof b==='string' && a.length===b.length && timingSafeEqual(Buffer.from(a),Buffer.from(b));
const STAGES=['Research','Identified','Outreach','Response received','Qualified','Discovery','Proposal','Negotiation','Closed-won','Closed-lost','Customer onboarding','Delivery completed'];
const limits={accounts:500,activities:2000,campaigns:100,evidence:100};
const idPattern=/^[a-zA-Z0-9_-]{1,80}$/;
const mimeTypes=['application/pdf','image/png','image/jpeg','image/webp','text/plain','text/csv'];
const cookieName='__Host-ztp-owner';
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const clean=(v,max=2000)=>typeof v==='string' && v.length<=max;
const keys=['company','industry','country','city','size','website','businessModel','decisionRole','problem','maturity','signals','source','strategy','channel','firstContact','lastContact','nextFollowUp','framework','expectedClose','actualClose','reason','nextAction','notes','stageEntered','createdAt','updatedAt','archivedAt'];
function validate(records){
 if(!records || typeof records!=='object'||Array.isArray(records))return false;
 if(Object.keys(records).some(k=>!Object.hasOwn(limits,k)))return false;
 if(Buffer.byteLength(JSON.stringify(records))>950000)return false;
 for(const [k,max] of Object.entries(limits)){
  const rows=records[k];if(!Array.isArray(rows)||rows.length>max)return false;
  const ids=new Set();
  for(const r of rows){if(!r||typeof r.id!=='string'||!idPattern.test(r.id)||ids.has(r.id)||Object.values(r).some(v=>typeof v==='object'&&v!==null))return false;ids.add(r.id);
   if(k==='accounts'){
    if(!clean(r.company,160)||!r.company.trim()||!STAGES.includes(r.stage)||!keys.every(key=>r[key]===undefined||clean(r[key])))return false;
    if(!Number.isFinite(r.value)||r.value<0||r.value>1e9||!Number.isFinite(r.probability)||r.probability<0||r.probability>100||!Number.isFinite(r.score)||r.score<0||r.score>100)return false;
   }else if(!Object.values(r).every(v=>v===null||clean(v,4000)||typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'))return false;
  }
 }
 return records.activities.every(a=>records.accounts.some(r=>r.id===a.accountId));
}
function token(req){const m=String(req.headers.cookie||'').match(/(?:^|; )__Host-ztp-owner=([a-f0-9]{64})(?:;|$)/);return m?.[1]}
function makeHandler(getSql,env=process.env){
 return async function handler(req,res){
  const send=(status,data)=>res.status(status).json(data);
  res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Robots-Tag','noindex, nofollow');
  if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
  if(!env.ZTP_DATABASE_URL||!/^[0-9a-f]{64}$/.test(env.ZTP_OWNER_KEY_HASH||''))return send(503,{error:'Private workspace is not configured'});
  if(req.method==='POST'&&(req.headers.origin!=='https://'+req.headers.host||!String(req.headers['content-type']||'').startsWith('application/json')))return send(403,{error:'Invalid request origin'});
  try{
   const sql=getSql(env.ZTP_DATABASE_URL);const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};const action=req.method==='GET'?'read':body.action;
   if(action==='login'){
    const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0];const bucket=sha(ip);
    const [limit]=await sql`INSERT INTO ztp_login_limits(bucket,attempts,expires_at) VALUES (${bucket},1,now()+interval '15 minutes') ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN ztp_login_limits.expires_at<now() THEN 1 ELSE ztp_login_limits.attempts+1 END, expires_at=CASE WHEN ztp_login_limits.expires_at<now() THEN now()+interval '15 minutes' ELSE ztp_login_limits.expires_at END RETURNING attempts`;
    if(limit.attempts>10)return send(429,{error:'Too many attempts; try again in 15 minutes'});
    if(!clean(body.key,128)||!equal(sha(body.key),env.ZTP_OWNER_KEY_HASH))return send(401,{error:'Invalid access key'});
    const key=randomBytes(32).toString('hex');
    await sql`INSERT INTO ztp_sessions(digest,expires_at) VALUES (${sha(key)},now()+interval '8 hours')`;
    res.setHeader('Set-Cookie',cookie(key,28800));return send(200,{ok:true});
   }
   const t=token(req);
   if(!t)return send(401,{error:'Sign in required'});
   const sessions=await sql`SELECT digest FROM ztp_sessions WHERE digest=${sha(t)} AND expires_at>now()`;
   if(!sessions.length)return send(401,{error:'Session expired; sign in again'});
   if(action==='logout'){await sql`DELETE FROM ztp_sessions WHERE digest=${sha(t)}`;res.setHeader('Set-Cookie',cookie('',0));return send(200,{ok:true});}
   if(action==='read'){
    const [state]=await sql`SELECT records,version,updated_at FROM ztp_owner_state WHERE id=1`;
    const audit=await sql`SELECT action,record_id,created_at FROM ztp_owner_audit ORDER BY id DESC LIMIT 50`;
    return send(200,{...state,audit});
   }
   if(action==='save'){
    if(!Number.isInteger(body.version)||!validate(body.records))return send(400,{error:'Invalid records or size limit exceeded'});
    const changed=await sql`WITH updated AS (UPDATE ztp_owner_state SET records=${JSON.stringify(body.records)}::jsonb,version=version+1,updated_at=now() WHERE id=1 AND version=${body.version} RETURNING version), logged AS (INSERT INTO ztp_owner_audit(action) SELECT 'Save workspace revision '||version FROM updated) SELECT version FROM updated`;
    if(!changed.length)return send(409,{error:'Another device changed the workspace. Export a draft and reload.'});return send(200,changed[0]);
   }
   if(action==='upload'){
    if(!clean(body.name,150)||!mimeTypes.includes(body.mime)||!clean(body.data,1398104)||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.data))return send(400,{error:'Unsupported file or size'});
    const bytes=Buffer.from(body.data,'base64');if(!bytes.length||bytes.length>1048576)return send(400,{error:'1 MiB file limit'});
    const id=randomUUID();const hex=bytes.toString('hex');
    const rows=await sql`WITH locked AS (SELECT id FROM ztp_owner_state WHERE id=1 FOR UPDATE), inserted AS (INSERT INTO ztp_private_files(id,name,mime,bytes) SELECT ${id}::uuid,${body.name},${body.mime},decode(${hex},'hex') FROM locked WHERE (SELECT count(*) FROM ztp_private_files)<100 RETURNING id), logged AS (INSERT INTO ztp_owner_audit(action,record_id) SELECT 'Private evidence uploaded',id::text FROM inserted) SELECT id FROM inserted`;
    if(!rows.length)return send(409,{error:'Evidence vault is full'});return send(200,{id});
   }
   if(action==='files'){return send(200,{files:await sql`SELECT id,name,mime,octet_length(bytes) AS size,created_at FROM ztp_private_files ORDER BY created_at DESC`});}
   if(['download','deleteFile'].includes(action)){
    if(typeof body.id!=='string'||!/^[0-9a-f-]{36}$/.test(body.id))return send(400,{error:'Invalid file ID'});
    if(action==='deleteFile'){
     const rows=await sql`WITH removed AS (DELETE FROM ztp_private_files WHERE id=${body.id}::uuid RETURNING id), logged AS (INSERT INTO ztp_owner_audit(action,record_id) SELECT 'Private evidence removed',id::text FROM removed) SELECT id FROM removed`;
     return send(rows.length?200:404,{ok:!!rows.length});
    }
    const [file]=await sql`SELECT name,mime,encode(bytes,'base64') AS data FROM ztp_private_files WHERE id=${body.id}::uuid`;
    if(!file)return send(404,{error:'File not found'});return send(200,file);
   }
   return send(400,{error:'Unknown action'});
  }catch(err){return send(500,{error:'Private workspace temporarily unavailable'});}
 }
}
const handler=makeHandler(url=>require('@neondatabase/serverless').neon(url));
module.exports=handler;module.exports.validate=validate;module.exports.makeHandler=makeHandler;module.exports.STAGES=STAGES;
