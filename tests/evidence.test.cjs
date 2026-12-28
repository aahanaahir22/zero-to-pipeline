const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "dist", "evidence.html"), "utf8");
const expected = [
  "62bd12d230b07f5a1aed4d6c4be4434279bc1f18956effde2f2750c662d303d5",
  "e876ea0426e883e77f9695a71fc6ce4adbd3e77427470805af8bbda5296fc4dc",
  "e66651a1d2779579e50fc4a83001a096a22db4b4f6844d394aace2fd2935f67c",
  "85b4a90209a32ee00146e8c1a58ba02d4a7893e5b2fa6c47b4978d82213d9f89",
  "e7bfb0ea47b59dbd402d9cf1e5f40901c6ffac7a4cf326a6e8cb49f1fe382a0b"
];
test("dossier contains exactly five intact redacted WebP derivatives", () => {
  const found = [...html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
  assert.equal(found.length, 5);
  assert.deepEqual(found.map(m => crypto.createHash("sha256").update(Buffer.from(m[1], "base64")).digest("hex")), expected);
  assert.equal((html.match(/data-stage="/g) || []).length, 5);
  assert.match(html, /not independently verified/i);
  assert.match(html, /not a priced quote, payment or closed sale/i);
  assert.match(html, /Received written feedback/);
  assert.match(html, /not independently authored/);
  assert.match(html, /different sender than the prospect/);
  assert.match(html, /Mohammed Abdul Khadeer/);
});
test("historical owner report is corrected without redefining inquiry as a close", () => {
  const h = require("../analytics/historical.json");
  assert.equal(h.close, "2026-10-23");
  assert.equal((Date.parse(h.close)-Date.parse(h.start))/86400000, 21);
  assert.match(html, /not time to close/);
  assert.match(html, /pricing inquiry, not acceptance/);
});
test("stage filter keeps one consistent active control and visible count", () => {
  const listeners = new Map();
  const buttons = ["all","outreach","discovery","commercial","feedback"].map(filter => ({
    dataset:{filter}, active:filter==="all",
    setAttribute(name, val){this.active=val==="true"},
    addEventListener(event, fn){listeners.set(filter,fn)}
  }));
  const records = ["outreach","outreach","discovery","commercial","feedback"].map(stage => ({dataset:{stage},hidden:false}));
  const count = {textContent:"5 records"};
  const document = {querySelectorAll(sel){return sel==="[data-filter]"?buttons:records},getElementById(){return count}};
  vm.runInNewContext(fs.readFileSync(path.join(root,"dist","evidence.js"),"utf8"),{document});
  listeners.get("outreach")();
  assert.equal(records.filter(r=>!r.hidden).length,2);
  assert.equal(count.textContent,"2 records");
  assert.equal(buttons.filter(b=>b.active).length,1);
  listeners.get("commercial")(); assert.equal(count.textContent,"1 record");
  listeners.get("feedback")(); assert.equal(records.filter(r=>!r.hidden).length,1);
  listeners.get("all")(); assert.equal(records.filter(r=>!r.hidden).length,5);
  assert.equal(count.textContent,"5 records");
});

test("authenticated inbox review is distinct from original screenshots and private records", () => {
  assert.equal((html.match(/data-observation="/g) || []).length, 9);
  assert.match(html, /twelve distinct pitch threads/i);
  assert.match(html, /not a full inbox export/i);
  assert.match(html, /quoted · not paid/i);
  assert.match(html, /not a formal approved invoice, acceptance or collected revenue/i);
  assert.match(html, /not reconcile the separate owner-reported USD 800/i);
  assert.match(html, /walkthrough link.*marked seen/i);
  const itemBreakdown = html.match(/<dl class="ev-quote-lines">([\s\S]*?)<\/dl>/)[1];
  const amounts = [...itemBreakdown.matchAll(/<dd>₹([\d,]+)<\/dd>/g)].map(m => Number(m[1].replace(/,/g, "")));
  assert.equal(amounts.length, 8);
  assert.equal(amounts.slice(0, 7).reduce((a,b)=>a+b, 0), amounts[7]);
  assert.equal(amounts[7], 45000);
  const review = html.split('id="linkedin-review"')[1].split('id="records"')[0];
  assert.doesNotMatch(review, /https?:\/\/|\+91\s*\d|@gmail\.com|linkedin\.com\/in\//i);
  assert.match(review, /paraphrased review notes/i);
});
