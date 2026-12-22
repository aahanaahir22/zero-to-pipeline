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
  "77d3e2561f9fc508a173558dca4618c6fea2e422d242bfdacec552b841bb2278",
  "e66651a1d2779579e50fc4a83001a096a22db4b4f6844d394aace2fd2935f67c",
  "85b4a90209a32ee00146e8c1a58ba02d4a7893e5b2fa6c47b4978d82213d9f89"
];
test("dossier contains exactly four intact redacted WebP derivatives", () => {
  const found = [...html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
  assert.equal(found.length, 4);
  assert.deepEqual(found.map(m => crypto.createHash("sha256").update(Buffer.from(m[1], "base64")).digest("hex")), expected);
  assert.equal((html.match(/data-stage="/g) || []).length, 4);
  assert.match(html, /not independently authenticated/i);
  assert.match(html, /not a priced quote, payment or closed sale/i);
  assert.match(html, /Customer endorsement/);
  assert.match(html, /Not published/);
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
  const buttons = ["all","outreach","discovery","commercial"].map(filter => ({
    dataset:{filter}, active:filter==="all",
    setAttribute(name, val){this.active=val==="true"},
    addEventListener(event, fn){listeners.set(filter,fn)}
  }));
  const records = ["outreach","outreach","discovery","commercial"].map(stage => ({dataset:{stage},hidden:false}));
  const count = {textContent:"4 records"};
  const document = {querySelectorAll(sel){return sel==="[data-filter]"?buttons:records},getElementById(){return count}};
  vm.runInNewContext(fs.readFileSync(path.join(root,"dist","evidence.js"),"utf8"),{document});
  listeners.get("outreach")();
  assert.equal(records.filter(r=>!r.hidden).length,2);
  assert.equal(count.textContent,"2 records");
  assert.equal(buttons.filter(b=>b.active).length,1);
  listeners.get("commercial")(); assert.equal(count.textContent,"1 record");
  listeners.get("all")(); assert.equal(records.filter(r=>!r.hidden).length,4);
  assert.equal(count.textContent,"4 records");
});
