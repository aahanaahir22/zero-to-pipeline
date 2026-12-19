(function(root,factory){const lib=factory();if(typeof module==='object')module.exports=lib;else root.Experiment=lib})(globalThis,function(){
'use strict';
const z=1.959963984540054;
const valid=(k,n)=>Number.isInteger(k)&&Number.isInteger(n)&&n>0&&k>=0&&k<=n;
function wilson(k,n){if(!valid(k,n))return null;const p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-h),Math.min(1,c+h)]}
function difference(a,b){if(!valid(a.k,a.n)||!valid(b.k,b.n))return null;const p=a.k/a.n,q=b.k/b.n,[al,au]=wilson(a.k,a.n),[bl,bu]=wilson(b.k,b.n),d=q-p;return {absolute:d,relative:p===0?null:d/p,ci:[Math.max(-1,d-Math.sqrt((q-bl)**2+(au-p)**2)),Math.min(1,d+Math.sqrt((bu-q)**2+(p-al)**2))]}}
function sampleSize(p,delta){const q=p+delta;if(!(p>0&&p<1&&delta>0&&q<1))return null;const m=(p+q)/2;return Math.ceil((z*Math.sqrt(2*m*(1-m))+.8416212336*Math.sqrt(p*(1-p)+q*(1-q)))**2/delta**2)}
function parse(text){const lines=text.trim().split(/\r?\n/);if(lines.shift()?.trim()!=='account_id,arm,assigned_date,positive,meeting,won,revenue_usd,messages')throw Error('Use the exact CSV header shown. Pseudonymous IDs only; no commas in IDs.');return lines.filter(x=>x.trim()).map((line,i)=>{const c=line.split(',').map(s=>s.trim());if(c.length!==8)throw Error('Row '+(i+2)+' must have eight fields');const [id,arm,assigned,positive,meeting,won,revenue,messages]=c;return {id,arm,assigned,positive,meeting,won,revenue,messages}})}
function analyze(rows,{asOf,windowDays=14,planned=0,mde=0,metric='meeting'}){
 const day=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!day(asOf)||!Number.isInteger(windowDays)||windowDays<0||!Number.isInteger(planned)||planned<1||!(mde>=0&&mde<=1)||!['positive','meeting','won'].includes(metric))throw Error('Check study plan inputs.');
 const seen=new Map(),flags=[],arms={A:{n:0,mature:0,positive:0,meeting:0,won:0,revenue:0},B:{n:0,mature:0,positive:0,meeting:0,won:0,revenue:0}};let duplicates=0,contamination=0,invalid=0,missing=0,immature=0,multi=0;
 for(const r of rows){
  if(!r.id||!['A','B'].includes(r.arm)||!day(r.assigned)||r.assigned>asOf){invalid++;continue}
  if(seen.has(r.id)){duplicates++;if(seen.get(r.id)!==r.arm)contamination++;continue}seen.set(r.id,r.arm);
  const a=arms[r.arm];a.n++;
  if(r.messages!==''&&(!Number.isInteger(+r.messages)||+r.messages<0))invalid++;
  else if(r.messages==='')missing++;
  else if(+r.messages>1)multi++;
  if((Date.parse(asOf)-Date.parse(r.assigned))/864e5<windowDays){immature++;continue}
  if(![r.positive,r.meeting,r.won].every(v=>v==='0'||v==='1')||r.revenue===''||!Number.isFinite(+r.revenue)||+r.revenue<0){missing++;continue}
  if(r.won==='0'&&+r.revenue>0){invalid++;continue}
  a.mature++;for(const k of ['positive','meeting','won'])a[k]+=+r[k];a.revenue+=+r.revenue;
 }
 const n=arms.A.n+arms.B.n;const imbalance=n>=20&&(arms.A.n-arms.B.n)**2/n>6.6348966; // 1 df chi-square, p < .01
 if(duplicates)flags.push(duplicates+' duplicate account rows');if(contamination)flags.push(contamination+' accounts in both arms');if(invalid)flags.push(invalid+' invalid rows / fields');if(missing)flags.push(missing+' missing outcomes / message counts');if(immature)flags.push(immature+' assigned accounts not yet mature');if(multi)flags.push(multi+' accounts with multiple messages; check protocol');if(imbalance)flags.push('Sample ratio mismatch (50/50 chi-square, p < .01)');if(n<20)flags.push('Too few accounts for approximate assignment-imbalance check');
 const complete=!duplicates&&!contamination&&!invalid&&!missing&&!immature&&!imbalance&&!multi;
 const d=difference({k:arms.A[metric],n:arms.A.mature},{k:arms.B[metric],n:arms.B.mature});
 const adequate=arms.A.mature>=planned&&arms.B.mature>=planned;
 let decision='Inconclusive';if(!complete)decision=duplicates||contamination||invalid||missing||imbalance||multi?'Investigate tracking / protocol':'Continue collecting mature outcomes';else if(!adequate)decision='Continue collecting to planned sample';else if(d&&d.ci[0]>0&&d.absolute>=mde)decision='Candidate: adopt B';else if(d&&d.ci[1]<0&&-d.absolute>=mde)decision='Candidate: adopt A';
 return {arms,n,flags,decision,d,complete,adequate,metric};
}
return {wilson,difference,sampleSize,parse,analyze};
});
