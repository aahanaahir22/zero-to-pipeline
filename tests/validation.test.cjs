const {test}=require('node:test'),assert=require('node:assert/strict'),V=require('../dist/validation-core');
test('practice is deterministic, separate from real accounts, and gates immature and underpowered outcomes',()=>{
 const early=V.practice('2026-12-08'),late=V.practice('2026-12-15');
 assert.equal(early.result.arms.A.mature,0);assert.equal(early.result.d,null);assert.equal(early.result.decision,'Continue collecting mature outcomes');
 assert.equal(late.result.n,250);assert.deepEqual([late.result.arms.A.n,late.result.arms.B.n],[125,125]);assert.equal(late.result.arms.A.meeting,11);assert.equal(late.result.arms.B.meeting,16);assert.equal(late.result.adequate,false);assert.match(late.result.decision,/planned sample/);
 assert.ok(late.result.d.ci[0]<0&&late.result.d.ci[1]>0);assert.equal(late.csv,V.practice('2026-12-15').csv);assert.equal(late.csv.split('\n').filter(x=>x.startsWith('PRACTICE-')).length,250);assert.match(early.csv,/PRACTICE-001,A,2026-12-01,,,,,1/);
});
const pilot=(ref,kind='independent-self-report')=>({schema:'ztp-pilot-v2',reference:ref,kind,consentToShare:true,minutes:10,capturedAt:'2026-12-28T00:00:00Z',ease:'Easy',intent:'Yes',tasks:{research:'completed',qualification:'blocked',negotiation:'completed',capacity:'completed'},worked:'private text'});
test('pilot aggregation excludes owner tests, non-consent, duplicate references and PII',()=>{
 const r=V.pilotSummary([pilot('abc'),pilot('ABC'),pilot('owner','owner-self-test'),{...pilot('no-consent'),consentToShare:false},null]);
 assert.equal(r.independentReports,1);assert.equal(r.ownerSelfTests,1);assert.equal(r.rejected,3);assert.equal(r.allCompleted,0);assert.equal(r.taskCounts.qualification.blocked,1);assert.equal(r.medianMinutes,10);assert.equal(r.wouldUse,1);assert.doesNotMatch(JSON.stringify(r),/private text|abc/);assert.equal(V.pilotSummary([]).medianMinutes,null);
});
const base={start:'2026-11-01',end:'2026-11-07',value:7,denominator:10,source:'fixture-A'},follow={start:'2026-11-08',end:'2026-11-21',value:28,denominator:40,source:'fixture-B'};
test('impact normalizes unequal periods and refuses missing evidence, overlap and invalid counts',()=>{
 const r=V.impact({metric:'inquiries-per-week',baseline:base,followup:follow});assert.equal(r.before,7);assert.equal(r.after,14);assert.equal(r.relativeChange,100);assert.match(r.kind,/NOT INDEPENDENTLY VERIFIED/);
 for(const f of [{...follow,source:''},{...follow,start:'2026-11-05'},{...follow,value:2.5}])assert.throws(()=>V.impact({metric:'inquiries-per-week',baseline:base,followup:f}));
 assert.equal(V.impact({metric:'inquiries-per-week',baseline:{...base,value:0},followup:follow}).relativeChange,null);
 assert.throws(()=>V.impact({metric:'conversion-rate',baseline:base,followup:{...follow,denominator:20}}));
 assert.equal(V.impact({metric:'conversion-rate',baseline:base,followup:follow}).absoluteChange,0);
 assert.throws(()=>V.impact({metric:'quote-minutes',baseline:base,followup:{...follow,denominator:0}}));
});
