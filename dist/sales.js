(function (root) {
  const stages =
    "Research|Identified|Outreach|Response received|Qualified|Discovery|Proposal|Negotiation|Closed-won|Closed-lost|Customer onboarding|Delivery completed".split(
      "|",
    );
  const dimensions = ["Fit", "Need", "Access", "Potential", "Urgency"];
  function score(row, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    if (!total || weights.some((w) => !Number.isFinite(w) || w < 0))
      throw Error("Set at least one positive weight.");
    return dimensions.reduce(
      (sum, key, i) => sum + (Number(row[key] || 0) * weights[i]) / total,
      0,
    );
  }
  function forecast({
    volume,
    rate,
    close,
    value,
    capacity,
    cost,
    delivery,
    target,
  }) {
    return (typeof module==="object"?require("./intelligence"):Intel).forecast({volume,rate,close,value,capacity,cost,delivery,target});
  }
  function add(rows, row) {
    if (
      !row.Company.trim() ||
      rows.some(
        (x) =>
          x.Company.trim().toLowerCase() === row.Company.trim().toLowerCase() &&
          x.Market.trim().toLowerCase() === row.Market.trim().toLowerCase(),
      )
    )
      throw Error("Missing company or duplicate company and market.");
    rows.push(row);
  }
  function move(row, stage) {
    if (!stages.includes(stage)) throw Error("Unknown stage");
    if (row.Stage !== stage) {
      row.Stage = stage;
      row.history.push(new Date().toISOString() + " · " + stage);
    }
  }
  function experiment(a, b) {
    if ([a, b].some((x) => [x.n,x.replies,x.meetings].some(v=>!Number.isSafeInteger(v)||v<0) || x.n <= 0 || x.replies > x.n || x.meetings > x.n))
      throw Error("Use positive samples and counts within sample size.");
    return [
      (b.replies / b.n - a.replies / a.n) * 100,
      (b.meetings / b.n - a.meetings / a.n) * 100,
    ];
  }
  const api = { stages, dimensions, score, forecast, add, move, experiment };
  if (typeof module === "object") module.exports = api;
  else root.Sales = api;
})(globalThis);
