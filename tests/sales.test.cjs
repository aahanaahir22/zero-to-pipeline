const assert = require("node:assert/strict");
const sales = require("../dist/sales");
const core = require("../dist/core");
const row = { Company: "Sample", Market: "UAE", history: [], Fit: 100 };
assert.equal(sales.score(row, [25, 25, 15, 20, 15]), 25);
assert.throws(() => sales.score(row, [0, 0, 0, 0, 0]));
assert.throws(() => sales.add([row], { ...row, Company: " sample " }));
sales.move(row, "Proposal");
assert.equal(row.history.length, 1);
assert.throws(() => sales.move(row, "Fake"));
const input = {
  volume: 250,
  rate: 22,
  close: 2,
  value: 800,
  capacity: "",
  cost: "",
  delivery: "",
  target: 800,
};
assert.ok(Math.abs(sales.forecast(input).revenue - 880) < 0.001);
assert.equal(sales.forecast({ ...input, capacity: 1 }).revenue, 800);
assert.deepEqual(
  sales.experiment(
    { n: 10, replies: 1, meetings: 0 },
    { n: 10, replies: 2, meetings: 1 },
  ),
  [10, 10],
);
assert.equal(core.parseCSV(core.csv([row], ["Company"]))[0].Company, "Sample");
assert.equal(core.seed.accounts[0].paid, 800);
console.log("Sales checks passed");
