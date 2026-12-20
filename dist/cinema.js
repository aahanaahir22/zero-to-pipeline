/* Canvas projections and scroll choreography. No private data or third-party requests. */
(()=>{'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],TAU=2*Math.PI,D=Math.PI/180,GOLD='#f1bd77',MINT='#72e2b9',INK='#c6e1d4';
const media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches;const toggle=$('#motion-toggle');
try{if(sessionStorage.getItem('ztp-motion')==='paused')paused=true;}catch{}
const canvases=[];
function syncMotion(){document.body.classList.toggle('motion-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Resume motion':'Pause motion';canvases.forEach(c=>c.refresh())}
toggle.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('ztp-motion',paused?'paused':'playing')}catch{}syncMotion()});
media.addEventListener('change',e=>{paused=e.matches;syncMotion()});
let last=0,raf=0;const tick=t=>{raf=0;if(paused||document.hidden)return;if(t-last>=40){last=t;canvases.forEach(c=>{if(c.visible&&c.animates)c.paint(t)})}if(canvases.some(c=>c.visible&&c.animates))raf=requestAnimationFrame(tick)};
function wake(){if(!raf&&!paused&&!document.hidden&&canvases.some(c=>c.visible&&c.animates))raf=requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});
function canvasScene(id,draw,{animates=true}={}){
 const canvas=$(id);if(!canvas)return null;const context=canvas.getContext('2d',{alpha:true});if(!context)return null;
 let width=0,height=0,dpr=1;const scene={visible:false,animates,px:0,py:0,
  paint(t=0){if(!width||!height)return;context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,width,height);draw(context,width,height,paused?0:t,scene);canvas.parentElement.classList.add('is-ready')},
  refresh(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.65);const w=Math.round(width*dpr),h=Math.round(height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}scene.paint();wake()}
 };
 const intersection=new IntersectionObserver(es=>{scene.visible=es[0].isIntersecting;if(scene.visible){scene.paint();wake()}},{threshold:0});intersection.observe(canvas);new ResizeObserver(scene.refresh).observe(canvas);
 canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||paused)return;const r=canvas.getBoundingClientRect();scene.px=(e.clientX-r.left-r.width/2)/r.width;scene.py=(e.clientY-r.top-r.height/2)/r.height;if(!animates)scene.paint()},{passive:true});canvas.addEventListener('pointerleave',()=>{scene.px=0;scene.py=0});canvases.push(scene);scene.refresh();return scene;
}
function line(ctx,pts,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();let pen=false;for(const p of pts){if(!p){pen=false;continue}if(pen)ctx.lineTo(p[0],p[1]);else{ctx.moveTo(p[0],p[1]);pen=true}}ctx.stroke()}
function dot(ctx,x,y,r,color,glow=0){ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0}
function text(ctx,s,x,y,color=INK,size=11,align='left'){ctx.fillStyle=color;ctx.font=size+'px monospace';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
const routeA={lat:22,lon:79,label:'INDIA'},routeB={lat:25.2048,lon:55.2708,label:'DUBAI'};
function unit(p){const a=p.lat*D,b=p.lon*D;return [Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)]}
const va=unit(routeA),vb=unit(routeB),arc=Math.acos(va.reduce((n,x,i)=>n+x*vb[i],0));
function routeAt(f){const a=Math.sin((1-f)*arc)/Math.sin(arc),b=Math.sin(f*arc)/Math.sin(arc),u=va.map((v,i)=>v*a+vb[i]*b);return {lat:Math.atan2(u[2],Math.hypot(u[0],u[1]))/D,lon:Math.atan2(u[1],u[0])/D}}
function drawRoute(ctx,w,h,t,s){const cx=w*.5,cy=h*.40,R=Math.min(h*.38,w*.35),lat0=(20+s.py*12)*D,lon0=(67+s.px*22)*D;
 function project(lat,lon,r=R){const a=lat*D,b=lon*D-lon0,z=Math.sin(lat0)*Math.sin(a)+Math.cos(lat0)*Math.cos(a)*Math.cos(b);return {x:cx+r*Math.cos(a)*Math.sin(b),y:cy-r*(Math.cos(lat0)*Math.sin(a)-Math.sin(lat0)*Math.cos(a)*Math.cos(b)),z}}
 const glow=ctx.createRadialGradient(cx,cy,R*.1,cx,cy,R*1.35);glow.addColorStop(0,'rgba(51,157,124,.24)');glow.addColorStop(.72,'rgba(15,91,70,.18)');glow.addColorStop(1,'rgba(15,91,70,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 const circle=ctx.createRadialGradient(cx-R*.34,cy-R*.25,0,cx,cy,R);circle.addColorStop(0,'rgba(27,77,62,.82)');circle.addColorStop(1,'rgba(4,28,23,.80)');ctx.fillStyle=circle;ctx.strokeStyle='#a7e6ca94';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.fill();ctx.stroke();
 const geo=(lat,lon)=>{const p=project(lat,lon);return p.z>=-0.004?[p.x,p.y]:null};
 for(let la=-60;la<=60;la+=20)line(ctx,Array.from({length:121},(_,i)=>geo(la,-180+i*3)),'#91e1ba39',.8);
 for(let lo=-180;lo<180;lo+=20)line(ctx,Array.from({length:61},(_,i)=>geo(-90+i*3,lo)),'#91e1ba45',.9);
 // Great-circle projection with visual elevation. Country reference, not travel tracking.
 const path=Array.from({length:41},(_,i)=>{const f=i/40,p=routeAt(f),v=project(p.lat,p.lon,R*(1+.095*Math.sin(Math.PI*f)));return [v.x,v.y]});
 ctx.save();ctx.shadowColor=GOLD;ctx.shadowBlur=10;line(ctx,path,GOLD,2.2);ctx.restore();
 if(!paused){const f=(t/2600)%1,p=routeAt(f),q=project(p.lat,p.lon,R*(1+.095*Math.sin(Math.PI*f)));dot(ctx,q.x,q.y,3.8,'#fff2c9',10)}
 const a=project(routeA.lat,routeA.lon),b=project(routeB.lat,routeB.lon);
 for(const [p,label,side] of [[a,'INDIA',1],[b,'DUBAI',-1]]){dot(ctx,p.x,p.y,5,side===1?MINT:GOLD,12);ctx.strokeStyle=side===1?MINT:GOLD;ctx.beginPath();ctx.arc(p.x,p.y,9,0,TAU);ctx.stroke();const tx=side===1?Math.min(w-12,p.x+R*.70):Math.max(12,p.x-R*.70),ty=p.y-(side===1?R*.28:R*.42);line(ctx,[[p.x,p.y],[p.x+side*R*.24,ty],[tx,ty]],'#e9d9b7',1);text(ctx,label,tx,ty-9,'#fff1db',Math.min(12,w/31),side===1?'right':'left')}
 // Decorative orbital accents outside the geographic grid.
 ctx.save();ctx.strokeStyle='#80dfba50';ctx.lineWidth=.8;ctx.setLineDash([2,6]);ctx.beginPath();ctx.ellipse(cx,cy,R*1.21,R*.77,-.25,0,TAU);ctx.stroke();ctx.restore();
 if(!paused){const k=t/2100;const xx=R*1.21*Math.cos(k),yy=R*.77*Math.sin(k);dot(ctx,cx+xx*Math.cos(-.25)-yy*Math.sin(-.25),cy+xx*Math.sin(-.25)+yy*Math.cos(-.25),2.4,MINT,7)}
}
canvasScene('#route-orb',drawRoute);
let act=0;const sceneNames=[['OPPORTUNITY','100 initial research references · distinct population'],['ACQUISITION','250 pitches · 55 positive replies · aggregate'],['EVIDENCE','Practice data · Wilson / Newcombe interval'],['ECONOMICS','Illustrative default forecast · 2,000 trials'],['DELIVERY','One reported customer · public deliverable']];
const goldenAngle=Math.PI*(3-Math.sqrt(5));const points=Array.from({length:100},(_,i)=>{const y=1-2*(i+.5)/100,r=Math.sqrt(1-y*y),a=i*goldenAngle;return [Math.cos(a)*r,y,Math.sin(a)*r]});
const model=Commercial.simulate(Commercial.defaults),ci=Experiment.difference({k:47,n:260},{k:61,n:260});
function engine(ctx,w,h,t,s){
 const cx=w/2,cy=h*.46,R=Math.min(w*.31,h*.37);
 for(let i=1;i<4;i++){ctx.strokeStyle='#82c7a91b';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,R*i/2,R*i/3,0,0,TAU);ctx.stroke()}
 if(act===0){const a=t/10000+s.px*1.7,c=Math.cos(a),si=Math.sin(a),p=points.map(([x,y,z],i)=>{const X=x*c+z*si,Z=-x*si+z*c,Y=y*Math.cos(.26)-Z*Math.sin(.26),depth=Z*Math.cos(.26)+y*Math.sin(.26),persp=1+depth*.22;return {x:cx+X*R*persp,y:cy+Y*R*persp,z:depth,i}}).sort((a,b)=>a.z-b.z);
  for(const p1 of p)if(p1.i%6===0)line(ctx,[[cx,cy],[p1.x,p1.y]],'#8ddbb92f',.6);for(const p1 of p)dot(ctx,p1.x,p1.y,1.5+(p1.z+1)*.75,p1.i%9===0?GOLD:(p1.z>0?MINT:'#3d826b'),p1.z>.7?6:0);
  text(ctx,'100',cx,cy-2,'#fff2d7',Math.min(44,w*.10),'center');text(ctx,'INITIAL RESEARCH',cx,cy+27,INK,10,'center');
 }else if(act===1){
  const cols=25,rows=10,step=Math.min(w*.74/cols,h*.60/rows),x0=(w-(cols-1)*step)/2,y0=cy-(rows-1)*step/2;
  for(let i=0;i<250;i++){const active=i<55,pulse=active&&Math.floor((t/80)%55)===i;dot(ctx,x0+i%cols*step,y0+Math.floor(i/cols)*step,Math.min(step*.29,4.2)+(pulse?1.2:0),active?GOLD:'#407d68',active?4:0)}
  text(ctx,'55 POSITIVE REPLIES',x0,Math.max(12,y0-19),GOLD,10);text(ctx,'250 PITCHES',x0+(cols-1)*step,Math.max(12,y0-19),INK,10,'right');
 }else if(act===2){
  const lo=Math.min(0,ci.ci[0])-.025,hi=Math.max(0,ci.ci[1])+.025,pad=Math.max(22,w*.10),x=v=>pad+(v-lo)/(hi-lo)*(w-2*pad),y=cy;line(ctx,[[pad,y],[w-pad,y]],'#6cba9580',5);line(ctx,[[x(0),y-45],[x(0),y+40]],'#b2d7bd',1);line(ctx,[[x(ci.ci[0]),y],[x(ci.ci[1]),y]],GOLD,7);dot(ctx,x(ci.absolute),y,7,'#ffedb8',12);text(ctx,'0 pp',x(0),y+56,INK,10,'center');text(ctx,(ci.absolute*100).toFixed(2)+' pp',x(ci.absolute),y-25,GOLD,13,'center');text(ctx,'95% CI CROSSES ZERO',cx,Math.max(14,y-75),INK,11,'center');
 }else if(act===3){
  const hist=Object.entries(model.hist??{});const max=Math.max(1,...hist.map(x=>x[1])),bw=Math.min(50,w*.65/Math.max(1,hist.length)),start=(w-bw*hist.length)/2,y=h*.75;
  hist.forEach(([k,n],i)=>{const H=n/max*h*.48,x=start+i*bw;ctx.fillStyle=i===Math.floor(hist.length/2)?GOLD:'#52b890';ctx.fillRect(x+3,y-H,bw-6,H);text(ctx,k,x+bw/2,y+13,INK,10,'center')});text(ctx,'ACCEPTED WINS / TRIAL',cx,h*.12,INK,11,'center');
 }else{
  const r=Math.min(w*.19,h*.28);ctx.shadowColor=GOLD;ctx.shadowBlur=14;ctx.lineWidth=2;ctx.strokeStyle=GOLD;ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,TAU-Math.PI/2);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#b8e6c94a';ctx.beginPath();ctx.arc(cx,cy,r+12,0,TAU);ctx.stroke();text(ctx,'$800',cx,cy-5,GOLD,Math.min(w*.10,44),'center');text(ctx,'REPORTED',cx,cy+26,INK,11,'center');const a=t/2400;dot(ctx,cx+Math.cos(a)*r,cy+Math.sin(a)*r,4,MINT,10);
 }
}
const engineScene=canvasScene('#opportunity-engine',engine);
function updateStage(){const b=$('#guide-nav [aria-pressed="true"]');act=b?+b.dataset.act:0;const [title,desc]=sceneNames[act];$('#engine-mode').textContent=title;$('#engine-description').textContent=desc;engineScene?.paint()}
new MutationObserver(updateStage).observe($('#guide-nav'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});updateStage();
let inputAt=0,manualAt=0,scrollQueued=false;const human=()=>{inputAt=performance.now()};window.addEventListener('wheel',human,{passive:true});window.addEventListener('touchmove',human,{passive:true});window.addEventListener('keydown',e=>{if(['PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(e.key)&&!['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))human()});
$('#guide-nav').addEventListener('click',e=>{if(e.isTrusted)manualAt=performance.now()});$('#guide-prev').addEventListener('click',()=>manualAt=performance.now());$('#guide-next').addEventListener('click',()=>manualAt=performance.now());
window.addEventListener('scroll',()=>{if(scrollQueued||paused||innerWidth<=660||performance.now()-inputAt>1200||performance.now()-manualAt<950)return;scrollQueued=true;requestAnimationFrame(()=>{scrollQueued=false;const outer=$('#guided').getBoundingClientRect(),mid=innerHeight*.59;if(outer.top>mid||outer.bottom<mid)return;const buttons=all('#guide-nav button'),best=buttons.reduce((a,b)=>Math.abs(b.getBoundingClientRect().top+b.offsetHeight/2-mid)<Math.abs(a.getBoundingClientRect().top+a.offsetHeight/2-mid)?b:a);if(+best.dataset.act!==act)best.click()})},{passive:true});
function drawNetwork(ctx,w,h){const x=w*.15,y=h*.5,r=Math.min(w*.093,32),rect=ctx.canvas.getBoundingClientRect();const buttons=all('#cap-list button');for(const b of buttons){const q=b.getBoundingClientRect(),tx=q.left-rect.left,ty=q.top-rect.top+q.height/2,active=b.getAttribute('aria-pressed')==='true';ctx.strokeStyle=active?'#a1f6c5':'#478a70';ctx.lineWidth=active?2:1;ctx.beginPath();ctx.moveTo(x+r,y);ctx.bezierCurveTo(w*.30,y,w*.25,ty,tx,ty);ctx.stroke();dot(ctx,tx-3,ty,active?4:2,active?GOLD:'#69b38f',active?8:0)}ctx.strokeStyle='#8ad4b0';ctx.fillStyle='#183f32';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();text(ctx,'Z/P',x,y,GOLD,Math.max(11,r*.58),'center')}
const network=canvasScene('#cap-network',drawNetwork,{animates:false});const capObserver=new MutationObserver(()=>network?.refresh());capObserver.observe($('#cap-list'),{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
syncMotion();
})();
