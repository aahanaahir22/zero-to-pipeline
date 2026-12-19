function forecast() {
  const defaults = {
    volume: 250,
    rate: 22,
    close: 2,
    value: 800,
    capacity: "",
    cost: "",
    delivery: "",
    target: 5000,
  };
  const labels = [
    "Monthly outreach",
    "Response %",
    "Reply to close %",
    "Deal USD",
    "Monthly delivery slots",
    "Acquisition spend USD",
    "Direct cost per sale USD",
    "Target USD",
  ];
  main.innerHTML =
    title(
      "Revenue model",
      "Illustrative monthly scenario. Expected wins = outreach × response × close rate, limited by delivery slots when supplied.",
    ) +
    `<form class="grid">${Object.keys(defaults)
      .map((k, i) =>
        input(
          k,
          db.settings[k] ?? defaults[k],
          labels[i],
          "number",
          (["close", "rate"].includes(k) ? 'max="100" ' : "") +
            ([4, 5, 6].includes(i) ? "" : "required"),
        ),
      )
      .join("")}</form><div id="projection"></div>`;
  const form = $("form");
  function calculate() {
    if (!form.checkValidity())
      return ($("#projection").textContent =
        "Check the inputs. Percentages must be between 0 and 100.");
    const v = values(form);
    db.settings = v;
    save();
    let base; try { base=Sales.forecast(v); } catch(err){$("#projection").textContent=err.message;return;}
    const margin = v.delivery === "" ? null : v.value - v.delivery;
    $("#projection").innerHTML =
      `<div class="panel">Expected monthly revenue<b>${usd(base.revenue)}</b>${base.wins.toFixed(2)} expected customers · CAC ${usd(base.cac)} · gross profit ${usd(base.gross)}</div><p>Required outreach at base rates · ${v.capacity !== "" && v.capacity * v.value < v.target ? "Increase delivery capacity" : (base.required ?? "Unreachable")}. Break-even sales · ${margin === null || v.cost === "" ? "Enter both costs" : margin > 0 ? Math.ceil(v.cost / margin) : "No positive margin"}.</p><h2>Close rate sensitivity</h2><div class="grid">${[
        0.5, 1, 1.5,
      ]
        .map((factor, i) => {
          const close = Math.min(100, v.close * factor),
            r = Sales.forecast({ ...v, close });
          return `<article><strong>${["Conservative", "Base", "Aggressive"][i]}</strong><p>${close}% close · ${usd(r.revenue)} monthly</p>Three months at constant rates · ${usd(3 * r.revenue)}</article>`;
        })
        .join(
          "",
        )}</div><small>CAC = acquisition spend / expected customers. Gross profit deducts direct delivery cost only. Break-even covers acquisition spend.</small>
<section><h2>Annual outlook</h2><p>At constant monthly assumptions, expected annual revenue is <b>${usd(base.revenue * 12)}</b>. ${base.gross !== null && v.cost !== "" ? "Annual contribution after acquisition spend is " + usd(12 * (base.gross - v.cost)) + "." : "Enter acquisition spend and direct cost to calculate contribution."}</p>
<details><summary>Monthly cumulative forecast</summary><div class="grid">${Array.from({ length: 12 }, (_, i) => `<div>Month ${i + 1} · ${usd(base.revenue * (i + 1))}</div>`).join("")}</div></details>
<h2>What changes the outcome?</h2><p>Monthly revenue by response and close rate. Select a result to apply both rates.</p><div class="grid">${[
        0.75, 1, 1.25,
      ]
        .map((scale) => {
          const rate = Math.min(100, v.rate * scale);
          return `<div><b>${rate.toFixed(2)}% response</b>${[0.5, 1, 1.5]
            .map((f) => {
              const close = Math.min(100, v.close * f);
              const result = Sales.forecast({ ...v, rate, close });
              return `<p><button type="button" data-rate="${rate}" data-close="${close}">${close.toFixed(2)}% close · ${usd(result.revenue)}</button></p>`;
            })
            .join("")}</div>`;
        })
        .join("")}</div></section>`;
  }
  $("#projection").onclick = (event) => {
    const cell = event.target.closest("[data-rate]");
    if (!cell) return;
    form.elements.rate.value = cell.dataset.rate;
    form.elements.close.value = cell.dataset.close;
    calculate();
    form.elements.rate.focus();
  };
  form.oninput = calculate;
  form.onsubmit = (ev) => ev.preventDefault();
  calculate();
}
function campaign() {
  const plan = [
    "Market",
    "Offer",
    "Ideal customer",
    "Research criteria",
    "Qualification process",
    "Commercial objective",
    "Hypothesis",
    "Audience",
    "Variant A",
    "Variant B",
    "Lessons",
    "Outreach target",
    "Weekly target",
    "Actual pitches",
    "Actual replies",
    "Actual meetings",
    "Actual customers",
    "Actual revenue USD",
    "A sample",
    "A positive",
    "A meetings",
    "B sample",
    "B positive",
    "B meetings",
  ];
  main.innerHTML =
    title(
      "Campaign 02",
      "Future campaign · enter observed counts only. Drafts stay in this browser. No messages are sent.",
    ) +
    `<form class="grid">${plan.map((k, i) => input(k, db.plan[k] ?? ({"Market":"UAE / United Kingdom / Singapore","Offer":"Customized B2B website development","Outreach target":100,"Weekly target":25,"Commercial objective":"2 paying customers · USD 2,000 in 30 days"})[k], k, i < 11 ? "text" : "number")).join("")}</form><div class="panel" id="comparison"></div><p><a href="./#outreach">Open outbound message drafts</a></p>`;
  const form = $("form");
  function compare() {
    const v = values(form),
      n = +v["Actual pitches"];
    if (
      !form.checkValidity() ||
      plan
        .slice(11)
        .some((k) => k !== "Actual revenue USD" && !Number.isInteger(+v[k]))
    )
      return ($("#comparison").textContent =
        "Use nonnegative whole counts and positive sample sizes.");
    if (n && ["Actual replies","Actual customers"].some(k=>v[k]!==""&&Number(v[k])>n)) {$("#comparison").textContent="Unique positive responses and customers cannot exceed actual pitches.";return;}
    db.plan = v;
    save();
    let report =
      "Owner-reported baseline · 22% positive / 18% meetings / 0.4% customers / $3.20 per outreach.";
    if (n)
      report +=
        "<p>Campaign 02 per pitch · " +
        plan
          .slice(14, 18)
          .map(
            (k) =>
              k.slice(7) +
              " " +
              (v[k] === ""
                ? "—"
                : k.includes("USD")
                  ? usd(v[k] / n)
                  : ((100 * v[k]) / n).toFixed(2) + "%"),
          )
          .join(" / ") +
        "</p>";
    if (plan.slice(18).every((k) => v[k] !== "")) {
      try {
        const [r, m] = Sales.experiment(
          ...["A", "B"].map((l) => ({
            n: +v[l + " sample"],
            replies: +v[l + " positive"],
            meetings: +v[l + " meetings"],
          })),
        );
        report +=
          "<p>B minus A · " +
          r.toFixed(2) +
          " percentage points for replies and " +
          m.toFixed(2) +
          " for meetings. " +
          (m > 0 ? "B leads" : m < 0 ? "A leads" : "Tie") +
          " on observed meeting rate. Check assignment and follow-up before acting.</p>";
      } catch (err) {
        report += e(err.message);
      }
    }
    $("#comparison").innerHTML = report;
  }
  main.insertAdjacentHTML(
    "beforeend",
    '<section><h2>Message builder</h2><p>New templates for future outreach. Edit the inputs to tailor the draft.</p><form id="builder" class="grid">' +
      [
        "Industry",
        "Buyer role",
        "Company size",
        "Pain point",
        "Value proposition",
      ]
        .map((k) => input(k, db.message?.[k]))
        .join("") +
      select(
        "Format",
        [
          "Connect",
          "Pitch",
          "Email",
          "Follow up",
          "Discovery",
          "Re-engage",
          "Close out",
        ],
        db.message?.Format,
      ) +
      '</form><label>Draft<textarea rows="6" id="draft" readonly></textarea></label></section>',
  );
  const builder = $("#builder");
  function compose() {
    const m = values(builder),
      p = values(form);
    db.message = m;
    save();
    const context = `For a ${m["Buyer role"] || "[role]"} at a ${m["Company size"] || "[size]"} ${m.Industry || "[industry]"} business in ${p.Market || "[market]"}, how are you handling ${m["Pain point"] || "[problem]"}?`;
    const offer = `I offer ${p.Offer || "[offering]"} to help ${m["Value proposition"] || "[outcome]"}.`;
    $("#draft").value = {
      Connect: context + " Open to connecting?",
      Pitch: context + " " + offer + " May I send a sketch?",
      Email:
        "Subject — " +
        (m["Pain point"] || "[problem]") +
        "\n\n" +
        context +
        " " +
        offer +
        " Would a short example be useful?",
      "Follow up": offer + " Would a walkthrough of the first step help?",
      Discovery: context + " Could we map the current process in 15 minutes?",
      "Re-engage":
        "Has your priority around " +
        (m["Pain point"] || "[problem]") +
        " changed?",
      "Close out":
        "I will close the loop on " +
        (p.Offer || "[offering]") +
        ". Thank you for considering it.",
    }[m.Format];
  }
  builder.oninput = compose;
  form.addEventListener("input", compose);
  compose();
  form.oninput = compare;
  form.onsubmit = (ev) => ev.preventDefault();
  compare();
}
function practice() {
  const cases = [
    [
      "Price",
      "The quote feels high.",
      "Which outcome would justify the fee?",
      "Separate essential scope from optional features.",
    ],
    [
      "Competitor",
      "Another studio quoted less.",
      "Can we compare support and acceptance criteria?",
      "Document the difference without speculating about a competitor.",
    ],
    [
      "Scope",
      "Can you add supplier verification?",
      "Which launch task would it replace?",
      "Estimate the change and agree on a revised milestone.",
    ],
    [
      "Budget",
      "We have a fixed cap.",
      "What must be operational on launch day?",
      "Offer a smaller paid pilot with a defined handover.",
    ],
    [
      "Delay",
      "Can we revisit next quarter?",
      "What decision is still open?",
      "Ask permission to follow up on an agreed date.",
    ],
  ];
  main.innerHTML =
    title(
      "Discovery & negotiation",
      "Hypothetical exercise · a marketplace founder needs a reliable supplier enquiry flow. The buying team values clear ownership and a realistic launch date.",
    ) +
    select(
      "scenario",
      cases.map((x) => x[0]),
    ) +
    '<div id="dialogue"></div>';
  function start() {
    const [, line, question, action] = cases[$("select").selectedIndex];
    $("#dialogue").innerHTML =
      `<section><h2>${line}</h2><div class="row">${button(question, "ask")}${button("Offer an immediate discount", "cut")}</div></section>`;
    function next(ask) {
      $("#dialogue").innerHTML =
        `<p>${ask ? "You uncovered the constraint before making a concession. The founder asks for a concrete next step." : "The founder asks what the lower price includes. You conceded margin before establishing the need."}</p><div class="row">${button(action, "align")}${button("Promise all changes at the original deadline", "promise")}</div>`;
      function finish(align) {
        $("#dialogue").innerHTML =
          `<section><h2>${ask && align ? "Aligned next step" : "Review the trade-off"}</h2><p>Discovery and relationship · ${ask ? "You invited the buyer to explain the constraint." : "Clarify the objection before discussing terms."}</p><p>Value, scope and ethics · ${align ? "The next step makes commitments explicit." : "An unverified deadline puts delivery and trust at risk."}</p>Margin protection · ${ask && align ? "Preserved" : "Reprice changes before agreeing."}</section>${button("Try another path", "retry")}`;
        $("#retry").onclick = start;
      }
      $("#align").onclick = () => finish(true);
      $("#promise").onclick = () => finish(false);
    }
    $("#ask").onclick = () => next(true);
    $("#cut").onclick = () => next(false);
  }
  $("select").onchange = start;
  start();
}
function kit() {
  main.innerHTML =
    title(
      "Sales kit",
      "Reusable planning resources. Download a worksheet or fill in an editable PDF. Customer documents stay private.",
    ) +
    input("filterKit", "", "Search by title or file type") +
    '<div class="grid">' +
    resources
      .map(
        ([label, file]) =>
          `<article><small>${file.split(".").pop().toUpperCase()}</small><h2>${label}</h2><a download href="reports/${file}">Download ${label}</a></article>`,
      )
      .join("") +
    "</div>";
  const filter = $("[name=filterKit]");
  filter.oninput = () =>
    document
      .querySelectorAll("article")
      .forEach(
        (a) =>
          (a.hidden = !a.textContent
            .toLowerCase()
            .includes(filter.value.toLowerCase())),
      );
}
function route() {
  const pages = {
    brief,
    accounts,
    forecast,
    campaign,
    practice,
    kit,
    decisions,
    intelligence, map: acquisitionMap, experiment: experimentLab, discovery: discoveryStudio, message: messageLab, vault: vaultPage,
  };
  const id = location.hash.slice(1);
  lockVaultOnRoute();
  document.onkeydown = null;
  const page = Object.hasOwn(pages, id) ? id : "brief";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + page));
  pages[page]();
  window.scrollTo(0, 0);
}
window.onhashchange = route;
route();
