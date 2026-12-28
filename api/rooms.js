const {createHash,randomBytes}=require('node:crypto');
const sha=s=>createHash('sha256').update(s).digest('hex');
const key=()=>randomBytes(32).toString('hex');
const cookieName='__Host-ztp-room';
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const getToken=(req,name)=>String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1);
const tokenValid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
const clean=(x,max)=>typeof x==='string'&&x.length<=max;
const validText=(x,max)=>clean(x,max)&&x.trim().length>0;
const roles=['buyer','reviewer','seller'];
async function ownerSession(sql,req){const t=getToken(req,'__Host-ztp-owner');if(!tokenValid(t))return false;return (await sql`SELECT digest FROM ztp_sessions WHERE digest=${sha(t)} AND expires_at>now()`).length>0}
async function memberSession(sql,req){const t=getToken(req,cookieName);if(!tokenValid(t))return null;const [s]=await sql`SELECT room_id,member_label,role FROM ztp_room_sessions WHERE digest=${sha(t)} AND expires_at>now() AND revoked_at IS NULL`;return s||null}
function roleCan(role,action){return action==='read'||action==='download'||action==='feedback'||(role==='seller'&&['revise','attach'].includes(action))||(role==='reviewer'&&action==='approve')}
async function scoped(sql,room,queries){const results=await sql.transaction([sql`SELECT set_config('ztp.room_id',${room},true)`,sql`SET LOCAL ROLE ztp_room_app`,...queries]);return results.slice(2)}
function makeHandler(getSql,env=process.env){
 return async(req,res)=>{
 const send=(code,data)=>res.status(code).json(data);res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
 if(req.method==='POST'&&(req.headers.origin!=='https://'+req.headers.host||!String(req.headers['content-type']||'').startsWith('application/json')))return send(403,{error:'Invalid request origin'});
 if(!env.ZTP_DATABASE_URL||env.ZTP_ROOMS_ENABLED!=='1')return send(503,{error:'Private rooms are not enabled'});
 try{
 const sql=getSql(env.ZTP_DATABASE_URL);
 let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};}catch{return send(400,{error:'Invalid JSON'})}
 if(!b||Array.isArray(b)||typeof b!=='object'||Buffer.byteLength(JSON.stringify(b))>1450000)return send(400,{error:'Invalid request size'});
 const action=req.method==='GET'?'status':b.action;
 if(action==='status'){const owner=await ownerSession(sql,req),member=await memberSession(sql,req);return send(200,{owner,member:member?{role:member.role,label:member.member_label}:null})}
 if(action==='join'){
 if(!tokenValid(b.invite))return send(400,{error:'Invalid invitation format'});
 const bucket=sha(String(req.headers['x-vercel-forwarded-for']||'unknown').split(',')[0]);
 const [limit]=await sql`INSERT INTO ztp_room_rate(bucket,attempts,expires_at) VALUES (${bucket},1,now()+interval '15 minutes') ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN ztp_room_rate.expires_at<now() THEN 1 ELSE ztp_room_rate.attempts+1 END, expires_at=CASE WHEN ztp_room_rate.expires_at<now() THEN now()+interval '15 minutes' ELSE ztp_room_rate.expires_at END RETURNING attempts`;
 if(limit.attempts>15)return send(429,{error:'Too many attempts'});
 const session=key();const [member]=await sql`WITH consumed AS (UPDATE ztp_room_invites SET used_at=now() WHERE digest=${sha(b.invite)} AND used_at IS NULL AND expires_at>now() RETURNING room_id,member_label,role) INSERT INTO ztp_room_sessions(digest,room_id,member_label,role,expires_at) SELECT ${sha(session)},room_id,member_label,role,now()+interval '8 hours' FROM consumed RETURNING role,member_label`;
 if(!member)return send(401,{error:'Invitation expired, used or invalid'});
 res.setHeader('Set-Cookie',cookie(session,28800));return send(200,{ok:true,role:member.role});
 }
 if(action==='logout'){const t=getToken(req,cookieName);if(tokenValid(t))await sql`UPDATE ztp_room_sessions SET revoked_at=now() WHERE digest=${sha(t)}`;res.setHeader('Set-Cookie',cookie('',0));return send(200,{ok:true})}
 const admin=await ownerSession(sql,req);
 if(['create','list','invite','revoke'].includes(action)){
 if(!admin)return send(401,{error:'Owner login required'});
 if(action==='list')return send(200,{rooms:await sql`SELECT id,title,revision,approved_revision,created_at FROM ztp_deal_rooms ORDER BY created_at DESC LIMIT 100`});
 if(action==='create'){
 if(!validText(b.title,160))return send(400,{error:'Room title required'});
 const [r]=await sql`INSERT INTO ztp_deal_rooms(title) VALUES (${b.title.trim()}) RETURNING id,title`;return send(201,r)}
 if(!uuid(b.roomId))return send(400,{error:'Invalid room ID'});
 if(action==='invite'){
 if(!roles.includes(b.role)||!validText(b.label,100))return send(400,{error:'Role and recipient label required'});
 const invite=key();const result=await sql`INSERT INTO ztp_room_invites(digest,room_id,member_label,role,expires_at) SELECT ${sha(invite)},id,${b.label.trim()},${b.role},now()+interval '24 hours' FROM ztp_deal_rooms WHERE id=${b.roomId}::uuid RETURNING room_id`;
 return result.length?send(201,{invite,expiresInHours:24}):send(404,{error:'Room not found'})}
 await sql.transaction([sql`UPDATE ztp_room_invites SET expires_at=now() WHERE room_id=${b.roomId}::uuid AND used_at IS NULL`,sql`UPDATE ztp_room_sessions SET revoked_at=now() WHERE room_id=${b.roomId}::uuid AND revoked_at IS NULL`]);return send(200,{ok:true});
 }
 let member;if(admin&&uuid(b.roomId))member={room_id:b.roomId,member_label:'Owner',role:'seller'};else member=await memberSession(sql,req);
 if(!member)return send(401,{error:'Invitation or owner session required'});
 const room=member.room_id, role=member.role,label=member.member_label;
 if(!roleCan(role,action)&&!(admin&&action==='approve'))return send(403,{error:'Role cannot perform this action'});
 if(action==='read'){
 const [r,events,docs]=await scoped(sql,room,[sql`SELECT id,title,scope,milestones,proposal,revision,approved_revision FROM ztp_deal_rooms WHERE id=${room}::uuid`,sql`SELECT member_label,role,kind,body,revision,created_at FROM ztp_room_events WHERE room_id=${room}::uuid ORDER BY id DESC LIMIT 100`,sql`SELECT id,name,revision,octet_length(bytes) AS size FROM ztp_room_documents WHERE room_id=${room}::uuid ORDER BY created_at DESC LIMIT 100`]);
 return r[0]?send(200,{room:r[0],events,documents:docs,role,admin}):send(404,{error:'Room not found'})}
 if(action==='revise'){
 if(!Number.isInteger(b.revision)||b.revision<1||!clean(b.scope,4000)||!clean(b.milestones,4000)||!clean(b.proposal,4000))return send(400,{error:'Invalid revision or text length'});
 const [rows]=await scoped(sql,room,[sql`WITH changed AS (UPDATE ztp_deal_rooms SET scope=${b.scope},milestones=${b.milestones},proposal=${b.proposal},revision=revision+1,approved_revision=NULL WHERE id=${room}::uuid AND revision=${b.revision} RETURNING id,revision), logged AS (INSERT INTO ztp_room_events(room_id,member_label,role,kind,body,revision) SELECT id,${label},${role},'revision','Proposal revised',revision FROM changed) SELECT revision FROM changed`]);return rows.length?send(200,rows[0]):send(409,{error:'Stale revision. Reload.'})}
 if(action==='approve'){
 if(!Number.isInteger(b.revision)||b.revision<1)return send(400,{error:'Invalid revision'});
 const [rows]=await scoped(sql,room,[sql`WITH changed AS (UPDATE ztp_deal_rooms SET approved_revision=revision WHERE id=${room}::uuid AND revision=${b.revision} AND length(trim(proposal))>0 AND approved_revision IS NULL RETURNING id,revision), logged AS (INSERT INTO ztp_room_events(room_id,member_label,role,kind,body,revision) SELECT id,${label},${role},'approval','Approved exact revision',revision FROM changed) SELECT revision FROM changed`]);return rows.length?send(200,rows[0]):send(409,{error:'Revision stale, already approved or missing proposal'})}
 if(action==='feedback'){
 if(!validText(b.text,2000)||!Number.isInteger(b.revision))return send(400,{error:'Feedback and revision required'});
 const [rows]=await scoped(sql,room,[sql`INSERT INTO ztp_room_events(room_id,member_label,role,kind,body,revision) SELECT id,${label},${role},'feedback',${b.text.trim()},revision FROM ztp_deal_rooms WHERE id=${room}::uuid AND revision=${b.revision} RETURNING id`]);return rows.length?send(201,{ok:true}):send(409,{error:'Stale revision'})}
 if(action==='attach'){
 if(!validText(b.name,150)||!clean(b.data,1398104)||!/^[A-Za-z0-9+/]+={0,2}$/.test(b.data)||!Number.isInteger(b.revision))return send(400,{error:'Invalid document'});
 const bytes=Buffer.from(b.data,'base64');if(bytes.length>1048576||bytes.length<5||bytes.subarray(0,5).toString()!=='%PDF-')return send(400,{error:'PDF only, maximum 1 MiB'});
 const [rows]=await scoped(sql,room,[sql`WITH changed AS (UPDATE ztp_deal_rooms SET revision=revision+1,approved_revision=NULL WHERE id=${room}::uuid AND revision=${b.revision} AND (SELECT count(*) FROM ztp_room_documents WHERE room_id=${room}::uuid)<30 RETURNING id,revision), inserted AS (INSERT INTO ztp_room_documents(room_id,revision,name,mime,bytes) SELECT id,revision,${b.name},'application/pdf',decode(${bytes.toString('hex')},'hex') FROM changed RETURNING id,revision), logged AS (INSERT INTO ztp_room_events(room_id,member_label,role,kind,body,revision) SELECT ${room}::uuid,${label},${role},'attachment','PDF attached; fresh approval required',revision FROM inserted) SELECT id,revision FROM inserted`]);return rows.length?send(201,rows[0]):send(409,{error:'Stale revision or document limit'})}
 if(action==='download'){
 if(!uuid(b.id))return send(400,{error:'Invalid document ID'});
 const [rows]=await scoped(sql,room,[sql`SELECT name,mime,encode(bytes,'base64') AS data FROM ztp_room_documents WHERE id=${b.id}::uuid AND room_id=${room}::uuid`]);return rows.length?send(200,rows[0]):send(404,{error:'Document not found'})}
 return send(400,{error:'Unknown action'});
 }catch{return send(503,{error:'Private rooms temporarily unavailable'})}
 }
}
module.exports=makeHandler(url=>require('@neondatabase/serverless').neon(url));module.exports.makeHandler=makeHandler;module.exports.roleCan=roleCan;module.exports.uuid=uuid;
