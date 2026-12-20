const deals = [
  [
    "Price cut",
    "Would you take $600 for an $800 build?",
    [
      [
        "Accept $600",
        0.75,
        1,
        0.5,
        "Absorb the discount. Check the cost ceiling before signing.",
      ],
      [
        "Cut scope by a quarter",
        0.75,
        0.75,
        0.5,
        "Agree which deliverables move out of launch.",
      ],
      [
        "Keep price and split payments",
        1,
        1,
        0.5,
        "Confirm whether cash timing is the actual constraint.",
      ],
    ],
  ],
  [
    "Scope change",
    "The buyer asks for an extra module.",
    [
      ["Include it", 1, 1.25, 0.5, "Allow 25% more delivery time."],
      [
        "Trade features",
        1,
        1,
        0.5,
        "Document the feature removed from launch.",
      ],
      [
        "Quote a change order",
        1.25,
        1.25,
        0.5,
        "Obtain written acceptance of the additional fee.",
      ],
    ],
  ],
  [
    "Competitive bid",
    "Another provider offers 20% less.",
    [
      [
        "Match the bid",
        0.8,
        1,
        0.5,
        "Confirm that support and handover are comparable.",
      ],
      [
        "Offer a paid pilot",
        0.25,
        0.2,
        1,
        "Limit the pilot to one measurable outcome.",
      ],
      [
        "Hold price",
        1,
        1,
        0.5,
        "Show what acceptance testing and support include.",
      ],
    ],
  ],
  [
    "Payment terms",
    "How much work would you finance before payment?",
    [
      ["Advance", 1, 1, 1, "Define cancellation and refund terms."],
      ["Half upfront", 1, 1, 0.5, "Collect the balance at acceptance."],
      ["At completion", 1, 1, 0, "Agree a sign-off deadline before starting."],
      [
        "Three milestones",
        1,
        1,
        0.3,
        "Collect 40% halfway and 30% at handover.",
        0.4,
      ],
    ],
  ],
  [
    "Delay",
    "The buyer needs another month.",
    [
      [
        "Defer the build",
        1,
        1,
        0,
        "Reconfirm availability in 30 days. No work until signature.",
      ],
      [
        "Offer discovery only",
        0.15,
        0.1,
        1,
        "Deliver a requirements brief with a separate build decision.",
      ],
      [
        "Release the slot",
        0,
        0,
        0,
        "Agree a follow-up date without reserving capacity.",
      ],
    ],
  ],
];
function decisions() {
  main.innerHTML =
    title(
      "Would you take $600?",
      "Negotiation simulation · Try an offer, then see what one more revision does to the deal. Every figure here is illustrative.",
    ) +
    '<div class="row" id="situations"></div><form id="terms" class="grid">' +
    [
      ["fee", 800, "Starting price · USD"],
      ["hours", 40, "Delivery hours"],
      ["cost", 12, "Cost per hour · USD"],
      ["extra", 0, "Unpaid revision hours"],
    ]
      .map(([k, v, l]) => input(k, v, l, "number", "required"))
      .join("") +
    '</form><section id="offer"></section><div id="verdict" aria-live="polite"></div>';
  const form = $("#terms");
  let scenario = 0,
    pick = 0, follow = "none";
  function show() {
    if (!form.checkValidity()) {
      $("#verdict").textContent = "Enter four nonnegative numbers.";
      return;
    }
    const { fee, hours, cost, extra } = values(form);
    const rows = deals[scenario][2].map(
      ([label, price, time, advance, note, mid = 0]) => {
        const base = fee * price, change = follow === "change" && time ? 120 : 0, amount = base + change,
          effort = time ? hours * time + Number(extra) + (follow === "free" || follow === "change" ? 8 : 0) : 0,
          expense = effort * cost;
        return {
          label,
          note,
          amount,
          effort,
          expense,
          profit: amount - expense,
          deposit: base * advance,
          mid: base * mid,
          gap: Math.max(
            0,
            (time ? (hours * time + Number(extra)) * cost / 2 : 0) - base * advance,
            expense - base * (advance + mid),
          ),
        };
      },
    );
    const x = rows[pick];
    $("#verdict").innerHTML =
      `<div class="panel"><small>${x.label} / Gross profit if accepted</small><b>${usd(x.profit)}</b>${usd(x.amount)} fee − ${usd(x.expense)} direct cost · ${x.amount ? ((x.profit * 100) / x.amount).toFixed(1) + "% margin" : "No sale"}<p>${x.note}</p></div>
 <div class="grid">${rows.map((r, i) => `<article><strong>${r.label}</strong><p>${usd(r.profit)} gross profit<br>${r.effort.toFixed(1)} hours · ${usd(r.gap)} peak cash gap</p><button data-pick="${i}" aria-pressed="${pick === i}">${pick === i ? "Selected" : "Compare"}</button></article>`).join("")}</div>
 <section><h2>Follow-up consequence</h2><p>The buyer asks for eight extra hours. Decide how to handle the request (illustrative).</p><div class="row"><button data-follow="none" aria-pressed="${follow==="none"}">No change</button><button data-follow="free" aria-pressed="${follow==="free"}">Absorb eight hours</button><button data-follow="change" aria-pressed="${follow==="change"}">Quote $120 change order</button><button data-follow="reject" aria-pressed="${follow==="reject"}">Decline / defer scope</button></div><p>${follow==="free"?"Extra work raises direct delivery cost; no extra revenue.":follow==="change"?"Assume the customer accepts the additional fee before proceeding.":follow==="reject"?"Preserve original agreed scope; agree a separate future decision.":"Compare the original offer."}</p></section><section><h2>Collection schedule</h2>Start ${usd(x.deposit)} · Halfway ${usd(x.mid)} · Acceptance ${usd(x.amount - x.deposit - x.mid)}
 <p>Costs accrue evenly. The gap is the largest amount you fund before an installment arrives. These figures assume acceptance and full payment. Acquisition costs and taxes are excluded.</p>
 <div class="row">${button("Add 8 revision hours", "revision")}${button("Reset", "reset")}${button("Print decision", "print-decision")}</div></section>`;
    document.querySelectorAll("[data-pick]").forEach(
      (b) =>
        (b.onclick = () => {
          pick = +b.dataset.pick;
          show();
          document.querySelector('[data-pick="' + pick + '"]').focus();
        }),
    );
    document.querySelectorAll("[data-follow]").forEach(b=>b.onclick=()=>{follow=b.dataset.follow;show();document.querySelector("[data-follow="+follow+"]").focus();});
    $("#revision").onclick = () => {
      form.elements.extra.value = Number(extra) + 8;
      show();
    };
    $("#reset").onclick = decisions;
    $("#print-decision").onclick = () => window.print();
  }
  function choose(i) {
    scenario = i;
    pick = 0;
    follow = "none";
    $("#offer").innerHTML = "<h2>" + deals[i][1] + "</h2>";
    document
      .querySelectorAll("[data-case]")
      .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.case === i));
    show();
  }
  $("#situations").innerHTML = deals
    .map(([name], i) => `<button data-case="${i}">${name}</button>`)
    .join("");
  document
    .querySelectorAll("[data-case]")
    .forEach((b) => (b.onclick = () => choose(+b.dataset.case)));
  form.oninput = show;
  form.onsubmit = (ev) => ev.preventDefault();
  choose(0);
}

