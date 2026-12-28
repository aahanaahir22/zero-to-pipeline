/* Animated account constellation. All geometry is illustrative; one dot per account represent the researched list only. */
(()=>{'use strict';
const canvas=document.getElementById('campaign-atlas'),toggle=document.getElementById('motion-toggle'),market=document.getElementById('market');
if(!canvas||!toggle||!market)return;
const media=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2,GOLD='#f1bd77',MINT='#72e2b9',INK='#c6e1d4',ctx=canvas.getContext('2d');
let paused=media.matches,visible=true,raf=0,last=-1,w=0,h=0,dpr=1,px=0,py=0,highlight='';
try{if(sessionStorage.getItem('ztp-motion')==='paused')paused=true}catch{}
const markets=[{key:'US',short:'US',side:-1,vertical:-1,phase:.4},{key:'UK',short:'UK',side:1,vertical:-1,phase:1.9},{key:'UAE',short:'UAE',side:-1,vertical:1,phase:3.3},{key:'SG',short:'SG',side:1,vertical:1,phase:4.9}];
const counts=Object.fromEntries(markets.map(m=>[m.key,window.CampaignAccounts.filter(a=>a[1]===m.key).length]));
function stroke(points,color,line=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke()}
function dot(x,y,r,color,glow=0){ctx.beginPath();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0}
function text(s,x,y,color,size=10,align='center',weight='400'){ctx.fillStyle=color;ctx.font=weight+' '+size+'px Mono, monospace';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function paint(ms=0){
 if(!ctx||!w||!h)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const time=paused?0:ms/1000,compact=w<390,cx=w*.5+px*10,cy=h*.48+py*5;
 const xspan=w*.29,yspan=h*.25,r=Math.min(w*.087,h*.117),hubR=Math.min(w*.12,h*.16);
 // A restrained orbital grid and fixed cluster locations, not an actual geographic visualization.
 const globeR=Math.min(w*.40,h*.47);
 for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(cx,cy,globeR*(1-i*.16),globeR*.60*(1-i*.13),-.22,0,TAU);ctx.strokeStyle=i===0?'#9ad4b535':'#6bab9022';ctx.lineWidth=1;ctx.stroke()}
 for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,globeR*(.24+i*.17),globeR*.70,Math.PI/4,0,TAU);ctx.strokeStyle='#5ea58a25';ctx.stroke()}
 for(const m of markets){
   const x=cx+m.side*xspan,y=cy+m.vertical*yspan,active=highlight===m.key,dim=highlight&&!active;
   const qx=cx+m.side*xspan*.58,qy=cy+m.vertical*yspan*.17;
   ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(qx,qy,x,y);ctx.strokeStyle=dim?'#77ae932e':active?'#f1bd77cb':'#80d5ad80';ctx.lineWidth=active?1.65:1;ctx.stroke();
   // The moving dot is a visual trace of the research network, never an outreach event.
   if(!paused&&!dim){let p=(time*.17+m.phase*.12)%1,u=1-p;dot(u*u*cx+2*u*p*qx+p*p*x,u*u*cy+2*u*p*qy+p*p*y,2.3,active?GOLD:MINT,9)}
   ctx.beginPath();ctx.arc(x,y,r+6,0,TAU);ctx.strokeStyle=dim?'#75b69621':active?'#f1bd7790':'#9ad7b94c';ctx.lineWidth=1;ctx.stroke();
   for(let j=0;j<counts[m.key];j++){const ang=j*2.399963+time*.07+m.phase,dist=r*.87*Math.sqrt((j+.5)/counts[m.key]),a=x+Math.cos(ang)*dist,b=y+Math.sin(ang)*dist,phase=(time*1.35+j*.57+m.phase),bright=(!paused&&Math.sin(phase)>.91)||j===0;dot(a,b,compact?1.5:2,dim?'#51806b':bright?GOLD:MINT,bright&&!dim?6:0)}
   const ly=y+(m.vertical<0?-r-15:r+16);text(m.short+' / '+counts[m.key],x,ly,active?GOLD:INK,compact?10:12,'center','700');
 }
 const grad=ctx.createRadialGradient(cx,cy,0,cx,cy,hubR*1.6);grad.addColorStop(0,'#367a5d85');grad.addColorStop(1,'#07201b00');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(cx,cy,hubR*1.6,0,TAU);ctx.fill();
 ctx.beginPath();ctx.arc(cx,cy,hubR,0,TAU);ctx.fillStyle='#0a2922';ctx.fill();ctx.strokeStyle='#f1bd7790';ctx.lineWidth=1.2;ctx.stroke();
 ctx.beginPath();ctx.arc(cx,cy,hubR+5,0,TAU);ctx.strokeStyle='#72e2b94b';ctx.stroke();
 text(String(window.CampaignAccounts.length),cx,cy-3,GOLD,Math.max(22,Math.min(38,hubR*.83)),'center','700');text('ACCOUNTS',cx,cy+17,INK,compact?7:9);
 if(!paused){const a=time*.52;dot(cx+Math.cos(a)*(hubR+5),cy+Math.sin(a)*(hubR+5),3,MINT,8)}
 canvas.parentElement.classList.add('is-ready');
}
function wake(){if(ctx&&!raf&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(t){raf=0;if(paused||!visible||document.hidden)return;if(t-last>=40){last=t;paint(t)}wake()}
function resize(){if(!ctx)return;const rect=canvas.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return;w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);paint(performance.now());wake()}
function sync(){document.body.classList.toggle('motion-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Resume motion':'Pause motion';if(paused){cancelAnimationFrame(raf);raf=0;px=py=0;document.querySelectorAll('.scene-reveal').forEach(n=>n.classList.add('in-view'))}paint(performance.now());wake()}
toggle.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('ztp-motion',paused?'paused':'playing')}catch{}sync()});
if(media.addEventListener)media.addEventListener('change',e=>{paused=e.matches;sync()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});
canvas.addEventListener('pointermove',e=>{if(paused||e.pointerType!=='mouse')return;let r=canvas.getBoundingClientRect();px=(e.clientX-r.left-r.width/2)/r.width;py=(e.clientY-r.top-r.height/2)/r.height},{passive:true});
canvas.addEventListener('pointerleave',()=>{px=py=0});
for(const a of document.querySelectorAll('.market-link')){
 a.addEventListener('pointerenter',()=>{highlight=a.dataset.market;paint(performance.now())});
 a.addEventListener('pointerleave',()=>{highlight='';paint(performance.now())});
 a.addEventListener('focus',()=>{highlight=a.dataset.market;paint(performance.now())});
 a.addEventListener('blur',()=>{highlight='';paint(performance.now())});
 a.addEventListener('click',()=>{market.value=a.dataset.market;market.dispatchEvent(new Event('change',{bubbles:true}))});
}
if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
if('IntersectionObserver'in window){
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){paint(performance.now());wake()}else{cancelAnimationFrame(raf);raf=0}},{threshold:0}).observe(canvas);
 if(!paused){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}},{threshold:.08});document.querySelectorAll('main>.wrap .section-title').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('scene-reveal');observer.observe(el)}})}
}
resize();sync();
})();
