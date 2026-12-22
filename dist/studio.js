const $ = (s) => document.querySelector(s),
  main = $("main"),
  e = Core.esc;
const usd = (n) =>
  n == null
    ? "—"
    : Number(n).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      });
const button = (label, id) =>
  `<button type="button" id="${id}">${label}</button>`;
const options = (list, v) =>
  list
    .map((x) => `<option ${x === v ? "selected" : ""}>${e(x)}</option>`)
    .join("");
const input = (key, value = "", label = key, type = "text", attrs = "") =>
  `<label>${e(label)}<input name="${e(key)}" type="${type}" value="${e(value)}" ${type === "number" ? 'min="0" step="any"' : ""} ${attrs}></label>`;
const select = (key, items, value, label = key) =>
  `<label>${label}<select name="${key}">${options(items, value)}</select></label>`;
const values = (form) => Object.fromEntries(new FormData(form));
const title = (heading, intro) =>
  `<small>AAHANA AHIR / STRATEGY WORKBENCH</small><h1>${heading}</h1><p>${intro}</p>`;
let timer;
function notify(msg) {
  $("#notice").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 4200);
}
const key = "ztp.studio.1";
let db = {
  rows: [],
  sandbox: [],
  weights: [25, 25, 15, 20, 15],
  plan: {},
  settings: {},
  views: [],
};
try {
  Object.assign(db, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {
  notify("Local storage unavailable. Export your work before leaving.");
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    return true;
  } catch {
    notify("Storage full or blocked. Changes are in memory only.");
    return false;
  }
}
const slides = [
  [
    "Commercial opportunity",
    "A business idea in Dubai",
    "I offered custom B2B websites to buyers who needed a technical partner.",
    "India → UAE",
    "Explain how technical delivery became part of the offer.",
  ],
  [
    "Market selection",
    "Start with the buyer",
    "I researched an initial pool of 100 prospects. Its overlap with later outreach is unknown.",
    "100",
    "Separate research coverage from outreach volume.",
  ],
  [
    "Prospecting strategy",
    "Find the capability gap",
    "The Dubai customer understood B2B commerce and needed help building the website.",
    "B2B",
    "For the next campaign, qualify business need and access before pitching.",
  ],
  [
    "Outbound execution",
    "Make the first approach",
    "I sent 250 unique LinkedIn pitches. These were outreach proposals. The count of priced quotations is unknown.",
    "250",
    "55 positive replies divided by 250 proposals gives 22%.",
  ],
  [
    "Customer discovery",
    "Listen before specifying",
    "The customer explained his business model and vision. I translated that into requirements for the website.",
    "45 meetings",
    "45 is the campaign total. Avoid assigning it to one customer.",
  ],
  [
    "Commercial closure",
    "Oct 23 agreement · owner-reported",
    "Campaign start was reported as October 2. The corrected reported agreement is October 23; selected records show an Oct 21 pitch and Oct 23 inquiry.",
    "$800",
    "21 days between reported start and corrected reported agreement; two visible days from pitch to inquiry do not establish close.",
  ],
  [
    "Implementation",
    "From agreement to delivery",
    "I built FreeZone B2B over approximately one month, incorporating requested changes and upgrades.",
    "≈ 1 month",
    "Show the delivered website. Keep delivery time separate from sales time.",
  ],
  [
    "Campaign analytics",
    "What did each pitch earn?",
    "One customer from 250 pitches gives 0.4%. Positive replies were 22% and meetings were 18% of outreach volume.",
    "$3.20",
    "Divide $800 by 250 pitches. Aggregate counts cannot establish individual drop-off.",
  ],
  [
    "Next campaign",
    "Track the missing links",
    "I would link each pitch to a prospect, separate first meetings from follow-ups and capture reasons for lost deals.",
    "02",
    "Show the future campaign planner and its empty results fields.",
  ],
  [
    "Capabilities",
    "One commercial owner",
    "I sourced the opportunity, understood the buyer’s business, closed the sale and carried the requirements through delivery.",
    "1 customer",
    "Use the executive summary to revisit the dates and commercial result.",
  ],
];
const pdf = "reports/Zero_to_Pipeline_Case_Study.pdf";
slides.push(
  [
    "Commercial risk",
    "What does a discount cost?",
    "At 40 hours and $12 per hour, cutting an illustrative $800 quote to $600 reduces gross profit from $320 to $120.",
    "−62.5%",
    "A hypothetical decision. Try another eight hours of revisions.",
  ],
  [
    "Qualification",
    "Find the weak assumption",
    "Compare fit and urgency with evidence of budget and decision authority. Record unanswered questions before advancing the deal.",
    "5 signals",
    "Open the scorecard and change a weight.",
  ],
  [
    "Measurement",
    "A reply is not a sale",
    "Aggregate totals cannot establish where individual buyers left the process. Link each pitch to an account and first meeting.",
    "22% replies",
    "55 positive responses divided by 250 pitches.",
  ],
  [
    "Planning",
    "Capacity changes the forecast",
    "At a 22% response rate and 2% reply-to-close assumption, 250 pitches imply 1.1 expected customers before capacity limits.",
    "$880 model",
    "Compare this illustrative expectation with the $800 reported sale.",
  ],
  [
    "Future test",
    "Can this repeat?",
    "Plan two message variants across 100 qualified prospects over 30 days. Track outcomes by account and review after the follow-up window.",
    "$2k target",
    "The two-customer goal is a planning assumption.",
  ],
);
const paths = {
  "Three-minute pitch": [0,3,4,5,6,7,14,9],
  "Full story": [0, 1, 2, 3, 4, 5, 6, 7, 12, 10, 11, 13, 8, 14, 9],
  Sales: [3, 4, 5, 10, 9],
  "Business development": [0, 1, 2, 5, 14],
  Operations: [11, 12, 13, 8],
  Growth: [3, 7, 12, 14],
  "Customer success": [4, 6, 8, 9],
  Solutions: [2, 4, 6, 10],
};
function brief() {
  main.innerHTML = `<div class="deck"><div class="row"><small>OWNER-REPORTED / OCTOBER 2026</small>${button("Full screen", "full")}<a href="${pdf}" download>Executive PDF</a></div><div id="slide"></div><div><div class="track"><i></i></div><div class="row">${button("← Previous", "prev")}<span id="position"></span>${button("Next →", "next")}<a href="#intelligence">Sales intelligence</a><a href="#map">International route</a></div></div></div>
<section><h2>India to Dubai</h2><details open><summary>Toggle route graphic</summary><svg viewBox="0 0 600 175" role="img" aria-label="Schematic commercial route from India to Dubai"><path fill="none" stroke="#176B52" stroke-width="4" class="route" d="M500 118 Q300 -70 100 118"/><circle cx="100" cy="118" r="8"/><circle cx="500" cy="118" r="8"/><text x="60" y="155">Dubai, UAE</text><text x="480" y="155">India</text></svg></details>October 2 · Reported campaign start → October 21 · Visible pitch → October 23 · Visible inquiry / reported agreement → reported implementation. <a href="https://freezoneb2b.vercel.app/">View FreeZone B2B</a></section>`;
  let i = 0,
    order = paths["Three-minute pitch"];
  $(".deck").insertAdjacentHTML(
    "afterbegin",
    '<div class="grid">' +
      select("role", Object.keys(paths), null, "Choose a tour") +
      '<label>Jump to chapter<select id="jump"></select></label></div>',
  );
  function changeTour() {
    order = paths[$("[name=role]").value];
    $("#jump").innerHTML = options(order.map((k) => slides[k][0]));
    turn(0);
  }
  $("[name=role]").onchange = changeTour;
  $("#jump").onchange = () => turn($("#jump").selectedIndex);
  function turn(n) {
    i = Math.max(0, Math.min(order.length - 1, n));
    const [topic, h, copy, value, note] = slides[order[i]];
    $("#jump").selectedIndex = i;
    $("#slide").innerHTML =
      `<div class="spread"><div><small>${topic}</small><h1>${h}</h1><p>${copy}</p><details><summary>Presenter notes</summary>${note}</details></div><div class="photo" style="${order[i] === 6 ? "background-image:linear-gradient(0deg,#111313dd,transparent),url(assets/freezone-public.jpg)" : ""}"><span class="number">${value}</span>${order[i] === 6 ? '<a href="https://freezoneb2b.vercel.app/">Open delivered website</a>' : ""}</div></div>`;
    $("#position").textContent = i + 1 + " / " + order.length;
    $(".track i").style.width = ((i + 1) * 100) / order.length + "%";
    $("#prev").disabled = !i;
    $("#next").disabled = i === order.length - 1;
  }
  changeTour();
  $("#next").onclick = () => turn(i + 1);
  $("#prev").onclick = () => turn(i - 1);
  document.onkeydown = (ev) => {
    if (ev.target.tagName === "SELECT") return;
    if (ev.key === "ArrowRight") turn(i + 1);
    if (ev.key === "ArrowLeft") turn(i - 1);
  };
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $(".deck").requestFullscreen();
    } catch {
      notify("Use your browser’s full screen command on this device.");
    }
  };
}
const fields = [
  "Company",
  "Market",
  "Industry",
  "Size",
  "Role",
  "Problem",
  "Maturity",
  "Signals",
  "Channel",
  "Personalization",
  "Value",
  "Probability",
  "FollowUp",
  "Next",
  "Outcome",
  "Stage",
  ...Sales.dimensions,
  "Framework",
  "Evidence",
];
const frameworks = {
  BANT: "Budget / Authority / Need / Timing",
  SPICED: "Situation / Pain / Impact / Critical event / Decision",
  MEDDICC:
    "Metrics / Economic buyer / Decision criteria / Decision process / Pain / Champion / Competition",
};
let sandbox = false;
function accounts() {
  const rows = sandbox ? db.sandbox : db.rows;
  main.innerHTML =
    title(
      "Prospect intelligence",
      'Non-confidential planning records stay on this browser. For sensitive records, use the encrypted vault. The anonymized Dubai sale is in the <a href="./#pipeline">original CRM</a>.',
    ) +
    `<div class="row">${button(sandbox ? "Return to working records" : "Enter sandbox", "switch")}<strong>${sandbox ? "Sandbox · practice only" : "Working records"}</strong>${button("Add prospect", "create")}${button("Export CSV", "export")}</div><label>Import CSV using the export headers<input type="file" id="csv" accept=".csv"></label><div id="edit"></div>
<details><summary>Scoring weights · missing evidence reduces coverage</summary><form id="weights" class="grid">${Sales.dimensions.map((k, i) => input(k, db.weights[i], k, "number", "required")).join("")}<button>Apply weights</button></form></details>
<form class="grid" id="filter">${input("q", "", "Search all fields")}${select("stage", ["All stages", ...Sales.stages])}${select("order", ["Score", "Value", "Follow-up", "Market"])}${select("due", ["All dates", "Due today or overdue"])}<button>Save view</button></form><div class="row" id="views"></div><div id="results"></div>`;
  $("#switch").onclick = () => {
    sandbox = !sandbox;
    accounts();
  };
  function edit(row) {
    $("#edit").innerHTML =
      `<section><h2>${row ? e(row.Company) : "New account"}</h2><form id="record"><div class="grid">${fields
        .map((k) => {
          const v = row?.[k] ?? "";
          if (k === "Stage") return select(k, Sales.stages, v);
          if (k === "Framework") return select(k, Object.keys(frameworks), v);
          const rating = Sales.dimensions.includes(k) || k === "Probability";
          return input(
            k,
            v,
            k + (rating ? " (0–100)" : k === "Value" ? " (USD)" : ""),
            rating || k === "Value"
              ? "number"
              : k === "FollowUp"
                ? "date"
                : "text",
            rating ? 'max="100"' : k === "Company" ? "required" : "",
          );
        })
        .join(
          "",
        )}</div><p id="criteria"></p><button>Save account</button> ${button("Cancel", "cancel")}</form><p>${(row?.history || []).map(e).join("<br>")}</p></section>`;
    const form = $("#record");
    const guide = () =>
      ($("#criteria").textContent =
        "Record evidence for " + frameworks[form.elements.Framework.value]);
    guide();
    form.elements.Framework.onchange = guide;
    $("#cancel").onclick = () => $("#edit").replaceChildren();
    form.onsubmit = (ev) => {
      ev.preventDefault();
      try {
        let item = { ...values(form), history: [...(row?.history || [])] };
        Sales.add(
          rows.filter((x) => x !== row),
          item,
        );
        const stage = item.Stage;
        item.Stage = row?.Stage;
        Sales.move(item, stage);
        item.history.push(
          new Date().toISOString() + " · " + (item.Next || "Record saved"),
        );
        if (row) Object.assign(row, item);
        else rows.push(item);
        save();
        accounts();
      } catch (err) {
        notify(err.message);
      }
    };
    form.elements.Company.focus();
  }
  $("#create").onclick = () => edit();
  $("#weights").onsubmit = (ev) => {
    ev.preventDefault();
    const weights = Object.values(values(ev.target)).map(Number);
    try {
      Sales.score({}, weights);
      db.weights = weights;
      save();
      draw();
    } catch (err) {
      notify(err.message);
    }
  };
  const filter = $("#filter");
  function draw() {
    const { q, stage, order, due } = values(filter),
      today = new Date().toLocaleDateString("sv-SE");
    const score = (r) => Intel.qualification(r, db.weights).conservative;
    const list = rows
      .filter(
        (r) =>
          fields.some((k) =>
            String(r[k]).toLowerCase().includes(q.toLowerCase()),
          ) &&
          (stage === "All stages" || r.Stage === stage) &&
          (due === "All dates" || (r.FollowUp && r.FollowUp <= today)),
      )
      .sort((a, b) =>
        order === "Value"
          ? b.Value - a.Value
          : order === "Market"
            ? a.Market.localeCompare(b.Market)
            : order === "Follow-up"
              ? a.FollowUp.localeCompare(b.FollowUp)
              : score(b) - score(a),
      );
    const open = list.filter((r) => Sales.stages.indexOf(r.Stage) < 8);
    $("#results").innerHTML =
      `<div class="panel">${list.length} accounts · weighted open pipeline<b>${usd(open.reduce((s, r) => s + (r.Value * r.Probability) / 100, 0))}</b>Value × entered probability. Blank probabilities contribute zero.</div><div class="grid">${Array.from(
        new Set(list.map((r) => r.Market)),
      )
        .map((m) => {
          const group = list.filter((r) => r.Market === m);
          const won = group.filter((r) =>
            [8, 10, 11].includes(Sales.stages.indexOf(r.Stage)),
          );
          const lost = group.filter((r) => r.Stage === "Closed-lost");
          return `<article><strong>${e(m || "Unassigned")}</strong> · ${group.length} accounts<br>${won.length} won / ${lost.length} lost · ${usd(won.reduce((sum, r) => sum + Number(r.Value), 0))} won value</article>`;
        })
        .join(
          "",
        )}</div><div class="grid">${select("bulk", Sales.stages, null, "Move selected to")}${button("Apply stage", "apply")}</div><div class="board" tabindex="0" role="region" aria-label="Opportunity stage board">${Sales.stages
        .map(
          (s, i) =>
            `<div class="lane" data-lane="${i}">${s}${list
              .filter((r) => r.Stage === s)
              .map(
                (r) =>
                  `<button draggable="true" data-row="${rows.indexOf(r)}">${e(r.Company)} · ${usd(r.Value)}</button>`,
              )
              .join("")}</div>`,
        )
        .join(
          "",
        )}</div>${list.map((r) => `<article><label><input type="checkbox" value="${rows.indexOf(r)}"> ${e(r.Company)} · ${e(r.Market)} · ${e(r.Stage)}</label><b>${score(r).toFixed(1)} / 100</b> · ${Math.round(Intel.qualification(r,db.weights).coverage*100)}% evidence coverage · ${Sales.dimensions.map((k) => k + " " + (r[k] === "" || r[k] == null ? "unknown" : e(r[k]))).join(" / ")}<p>${r.FollowUp && r.FollowUp <= today ? "Follow-up due · " : ""}${e(r.Next || "Confirm " + (Sales.dimensions.find((k) => !r[k]) || "decision date"))} ${e(r.FollowUp)}</p><button data-row="${rows.indexOf(r)}">Details & history</button> · ${Math.floor((Date.now() - Date.parse(r.history[0].split(" · ")[0])) / 86400000)} days on file</article>`).join("") || "<p>Add or import an account to start.</p>"}`;
    document.querySelectorAll("[data-row]").forEach((b) => {
      b.onclick = () => edit(rows[b.dataset.row]);
      b.ondragstart = (ev) =>
        ev.dataTransfer.setData("application/x-ztp", b.dataset.row);
    });
    document.querySelectorAll("[data-lane]").forEach((l) => {
      l.ondragover = (ev) => ev.preventDefault();
      l.ondrop = (ev) => {
        ev.preventDefault();
        const row = rows[ev.dataTransfer.getData("application/x-ztp")];
        if (row) {
          Sales.move(row, Sales.stages[l.dataset.lane]);
          save();
          draw();
        }
      };
    });
    $("#apply").onclick = () => {
      const checked = document.querySelectorAll("article input:checked");
      if (!checked.length) return notify("Select an account first.");
      checked.forEach((x) => Sales.move(rows[x.value], $("[name=bulk]").value));
      save();
      draw();
    };
  }
  filter.oninput = draw;
  filter.onsubmit = (ev) => {
    ev.preventDefault();
    db.views.push(values(filter));
    save();
    views();
  };
  function views() {
    $("#views").replaceChildren();
    db.views.forEach((v, i) => {
      const b = document.createElement("button");
      b.textContent = "View " + (i + 1) + " · " + v.stage;
      b.onclick = () => {
        for (const k in v) filter.elements[k].value = v[k];
        draw();
      };
      $("#views").append(b);
    });
  }
  views();
  draw();
  $("#export").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([Core.csv(rows, fields)], { type: "text/csv" }),
    );
    link.download = "prospects.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  $("#csv").onchange = async (ev) => {
    try {
      const incoming = Core.parseCSV(await ev.target.files[0].text());
      const next = [...rows];
      for (const raw of incoming) {
        const row = Object.fromEntries(fields.map((k) => [k, raw[k] || ""]));
        row.Stage ||= "Research";
        if (
          !Sales.stages.includes(row.Stage) ||
          [...Sales.dimensions, "Probability", "Value"].some(
            (k) =>
              !Number.isFinite(+row[k]) ||
              +row[k] < 0 ||
              (k !== "Value" && +row[k] > 100),
          )
        )
          throw Error("Check stages, USD values and ratings.");
        Sales.add(next, {
          ...row,
          history: [new Date().toISOString() + " · Imported"],
        });
      }
      rows.push(...next.slice(rows.length));
      save();
      accounts();
    } catch (err) {
      notify(err.message);
    }
  };
}

