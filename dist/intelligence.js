(function(root){
  const historical=Object.freeze({owner:"Aahana Ahir",research:100,outreach:250,positive:55,meetings:45,customers:1,revenue:800,formalQuotes:null,start:"2026-10-02",close:"2026-10-23",implementation:"Approximately one month",market:"Dubai, UAE",source:"Owner-reported aggregates; authenticated LinkedIn review documents a separate INR 45,000 quotation; USD 800, agreement and payment not independently verified or reconciled",currency:"USD"});
  const ratio=(n,d)=>Number.isFinite(n)&&Number.isFinite(d)&&d>0?n/d:null;
  const metricRows=()=>[
    ["Positive response ratio", historical.positive,historical.outreach,"positive responses / unique outreach pitches"],
    ["Meeting ratio",historical.meetings,historical.outreach,"discovery meetings / unique outreach pitches; not necessarily unique buyers"],
    ["Paying customer ratio",historical.customers,historical.outreach,"paying customers / unique outreach pitches"],
    ["Replies-to-meetings ratio",historical.meetings,historical.positive,"aggregate meetings / replies; not a tracked cohort conversion"],
    ["Customers per meeting",historical.customers,historical.meetings,"aggregate customers / meetings; not a tracked cohort conversion"]
  ].map(([label,n,d,definition])=>({label,n,d,value:ratio(n,d),definition}));
  function counts(input){
    for(const [k,v] of Object.entries(input)){if(!Number.isSafeInteger(v)||v<0)throw Error(k+" must be a nonnegative whole count.");}
    if(input.replies>input.n||input.customers>input.n)throw Error("Unique positive replies and customers cannot exceed outreach.");
    return input;
  }
  function wilson(success,n){
    if(!Number.isSafeInteger(success)||!Number.isSafeInteger(n)||n<=0||success<0||success>n)throw Error("Use observed whole counts within the sample size.");
    const p=success/n,z=1.95996398454005,den=1+z*z/n;
    const center=(p+z*z/(2*n))/den,half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/den;
    return [Math.max(0,center-half),Math.min(1,center+half)];
  }
  function compare(a,b,complete=false){
    for(const x of [a,b]){if(!Number.isSafeInteger(x.n)||x.n<1||!Number.isSafeInteger(x.success)||x.success<0||x.success>x.n)throw Error("Enter whole counts: 0 ≤ successful outcomes ≤ assigned outreach.");}
    const p=a.success/a.n,q=b.success/b.n,ai=wilson(a.success,a.n),bi=wilson(b.success,b.n),delta=q-p;
    const experiment=typeof module==="object"?require("./experiment"):root.Experiment;
    const interval=experiment?experiment.difference({k:a.success,n:a.n},{k:b.success,n:b.n}).ci:[Math.max(-1,delta-Math.hypot(q-bi[0],ai[1]-p)),Math.min(1,delta+Math.hypot(bi[1]-q,p-ai[0]))];
    const verdict=!complete?"Wait for comparable follow-up windows.":interval[0]>0?"B leads in this sample; validate on a fresh randomized cohort.":interval[1]<0?"A leads in this sample; validate on a fresh randomized cohort.":"Inconclusive; the interval includes no difference.";
    return {p,q,ai,bi,delta,relative:p?delta/p:null,interval,verdict};
  }
  function qualification(row,weights){
    const keys=["Fit","Need","Access","Potential","Urgency"];
    if(weights.length!==keys.length||weights.some(w=>!Number.isFinite(w)||w<0)||!weights.some(w=>w>0))throw Error("Use five nonnegative weights, at least one positive.");
    const known=keys.map((k,i)=>({k,w:weights[i],v:row[k]})).filter(x=>x.v!==""&&x.v!=null);
    if(known.some(x=>!Number.isFinite(Number(x.v))||Number(x.v)<0||Number(x.v)>100))throw Error("Ratings must be between 0 and 100.");
    const weight=known.reduce((s,x)=>s+x.w,0),total=weights.reduce((s,x)=>s+x,0),points=known.reduce((s,x)=>s+Number(x.v)*x.w,0);
    return {observed:weight?points/weight:null,coverage:weight/total,conservative:points/total,missing:keys.filter(k=>!known.some(x=>x.k===k))};
  }
  function pipeline(rows,today=new Date()){
    const wonStages=["Closed-won","Customer onboarding","Delivery completed"],lost=rows.filter(r=>r.Stage==="Closed-lost"),won=rows.filter(r=>wonStages.includes(r.Stage)),open=rows.filter(r=>!wonStages.includes(r.Stage)&&r.Stage!=="Closed-lost"),value=r=>Number(r.Value||0);
    const groups={};
    rows.forEach(r=>{const k=r.Market||"Unassigned";if(!Object.hasOwn(groups,k))Object.defineProperty(groups,k,{value:{count:0,won:0,wonValue:0},enumerable:true});groups[k].count++;if(wonStages.includes(r.Stage)){groups[k].won++;groups[k].wonValue+=value(r);}});
    return {total:rows.length,won:won.length,lost:lost.length,open:open.length,winRate:ratio(won.length,won.length+lost.length),wonValue:won.reduce((s,r)=>s+value(r),0),
      weighted:open.filter(r=>r.Probability!==""&&r.Probability!=null&&r.Value!==""&&r.Value!=null).reduce((s,r)=>s+value(r)*Number(r.Probability)/100,0),
      missingProbability:open.filter(r=>r.Probability===""||r.Probability==null).length,groups,stages:open.map(r=>{const latest=(r.history||[]).filter(x=>x.endsWith(" · "+r.Stage)).at(-1);const date=latest?Date.parse(latest.split(" · ")[0]):NaN;return {name:r.Company,stage:r.Stage,days:Number.isFinite(date)?Math.max(0,Math.floor((today-date)/86400000)):null,next:r.Next||"No action recorded"};})};
  }
  function forecast(v){
    const required=["volume","rate","close","value","target"];
    for(const k of [...required,"capacity","cost","delivery"]){if(!required.includes(k)&&(v[k]===""||v[k]==null))continue;if(v[k]===""||v[k]==null||!Number.isFinite(Number(v[k]))||Number(v[k])<0)throw Error("Invalid forecast input: "+k);}
    if(Number(v.rate)>100||Number(v.close)>100)throw Error("Rates cannot exceed 100%.");
    if(!Number.isSafeInteger(Number(v.volume))||(v.capacity!==""&&v.capacity!=null&&!Number.isSafeInteger(Number(v.capacity))))throw Error("Outreach and delivery slots must be whole numbers.");
    const p=Number(v.rate)*Number(v.close)/10000,cap=v.capacity===""||v.capacity==null?Infinity:Number(v.capacity),wins=Math.min(Number(v.volume)*p,cap),revenue=wins*Number(v.value),gross=v.delivery===""||v.delivery==null?null:wins*(Number(v.value)-Number(v.delivery));
    const acquisition=v.cost===""||v.cost==null?null:Number(v.cost);
    return {wins,revenue,gross,cac:acquisition!=null&&wins?acquisition/wins:null,contribution:gross!=null&&acquisition!=null?gross-acquisition:null,required:Number(v.target)===0?0:p*Number(v.value)>0&&cap*Number(v.value)>=Number(v.target)?Math.ceil(Number(v.target)/(p*Number(v.value))):null};
  }
  const api={historical,ratio,metricRows,counts,wilson,compare,qualification,pipeline,forecast};
  if(typeof module==="object")module.exports=api;else root.Intel=api;
})(globalThis);

