// Fast browser-independent smoke test for every route's renderer.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const nodes=new Map();
function node(sel){if(!nodes.has(sel))nodes.set(sel,{innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},querySelector(){return node('child')},close(){},showModal(){}});return nodes.get(sel)}
const ctx={console,Intl,URL,Blob,crypto:require('node:crypto').webcrypto,setTimeout,clearTimeout,localStorage:{getItem:()=>null,setItem(){}},location:{hash:'#overview'},document:{body:node('body'),querySelector:node,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},scrollTo(){}},navigator:{}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/core.js','utf8'),ctx);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),ctx);
const paths=['overview','accounts','pipeline','outreach','analytics','discovery','case','evidence','resources'];
for(const p of paths){ctx.location.hash='#'+p;vm.runInContext('route()',ctx);const html=node('#main').innerHTML;assert(html.length>500,p+' rendered content');assert(!html.includes('undefined'),p+' no undefined content');assert(!html.includes('NaN'),p+' no invalid metric');console.log('PASS reader route',p)}
vm.runInContext('editing=true',ctx);
for(const p of paths){ctx.location.hash='#'+p;vm.runInContext('route()',ctx);assert(node('#main').innerHTML.length>500);console.log('PASS workspace route',p)}
// Replay scenes, 100 marks and privacy of entered campaign details.
ctx.location.hash='#overview';vm.runInContext('editing=false;route()',ctx);
assert.equal((vm.runInContext('sceneArt(0)',ctx).match(/<i style=/g)||[]).length,100);
for(let i=0;i<5;i++){vm.runInContext('setScene('+i+')',ctx);assert(node('#chapter-detail').innerHTML.includes(['Research','Reach out','Discover','Close','Deliver'][i]));}
vm.runInContext('editing=true;state.brief={contacted:75,replies:8,problem:"Test-only sample"};route()',ctx);
assert(node('#main').innerHTML.includes('Test-only sample'));
assert(vm.runInContext('funnel()',ctx).includes('75'));
vm.runInContext('editing=false;route()',ctx);
assert(!node('#main').innerHTML.includes('Test-only sample'));
assert(!vm.runInContext('funnel()',ctx).includes('75'));
console.log('PASS replay stages, prospect marks, campaign detail and reader isolation');
