import fs from "node:fs";
import {
  Presentation,
  PresentationFile,
  Workbook,
  SpreadsheetFile,
} from "@oai/artifact-tool";
const out = "dist/reports/";
const slides = JSON.parse(fs.readFileSync(process.argv[2]));
const deck = Presentation.create({ slideSize: { width: 1280, height: 720 } });
for (const [i, [topic, title, body, value, note]] of slides.entries()) {
  const slide = deck.slides.add(),
    dark = i % 3 !== 1;
  slide.background.fill = dark ? "#111313" : "#F4F1E8";
  const ink = dark ? "#F4F1E8" : "#111313",
    accent = dark ? "#DFFF42" : "#176B52";
  function line(name, text, top, height, size, color, bold = false) {
    const shape = slide.shapes.add({
      name,
      geometry: "textbox",
      position: { left: 76, top, width: 1130, height },
      fill: "none",
      line: { fill: "none", width: 0 },
    });
    shape.text = text;
    shape.text.style = { typeface: "Arial", fontSize: size, color, bold };
  }
  line("section", topic.toUpperCase(), 52, 48, 22, accent, true);
  line("headline", title, 124, 100, 56, ink, true);
  line("measure", value, 238, 158, 96, accent, true);
  line("story", body, 422, 178, 33, ink);
  line(
    "source",
    "Aahana Ahir     /     " +
      ([9, 10, 11, 12, 13].includes(i)
        ? "Planning and practice"
        : "Owner-reported case") +
      "     /     " +
      (i + 1) +
      " of 15",
    630,
    50,
    19,
    ink,
  );
  slide.speakerNotes.textFrame.setText(note);
}
await (
  await PresentationFile.exportPptx(deck)
).save(out + "Commercial_Review.pptx");
const book = Workbook.create();
function sheet(name, description, head, rows) {
  const s = book.worksheets.add(name),
    r = (a) => s.getRange(a);
  s.showGridLines = false;
  r("B2").values = [[name]];
  r("B2").format.font = { bold: true, size: 14, color: "#176B52" };
  r("B3").values = [[description]];
  const end = String.fromCharCode(65 + head.length);
  r("B5:" + end + "5").write([head]);
  r("B5:" + end + "5").format.fill = "#192F29";
  r("B5:" + end + "5").format.font = { bold: true, color: "#FFFFFF" };
  r("B5:" + end + (5 + rows.length)).format.columnWidth = 24;
  r("B5:B40").format.columnWidth = 34;
  r("B5:" + end + (5 + rows.length)).format.rowHeight = 22;
  r("B6:" + end + (5 + rows.length)).write(rows);
  rows.forEach((row, i) =>
    row.forEach((v, j) => {
      if (v === null)
        r(String.fromCharCode(66 + j) + (6 + i)).format.fill = "#FFF1CB";
    }),
  );
  s.freezePanes.freezeRows(5);
  return r;
}
const series = (fn) => Array.from({ length: 12 }, (_, i) => fn(i + 6));
const summary = sheet(
  "Executive Summary",
  "Owner-reported Dubai engagement • October 2026. Yellow cells accept entries.",
  ["Measure", "Result", "Unit"],
  [
    ["Paid revenue", "='Historical Campaign'!C11", "USD"],
    ["Pitches", "='Historical Campaign'!C7", "LinkedIn"],
    ["Revenue per pitch", "=C6/C7", "USD"],
    ["Illustrative annual revenue", "=SUM('Revenue Forecast'!G6:G17)", "USD"],
    ["Open weighted pipeline", "=SUM('Sales Pipeline'!G6:G17)", "USD"],
    ["Checks", "=COUNTIF('Validation Checks'!C6:C9,\"Review\")", "issues"],
  ],
);
summary("C8").setNumberFormat("0.00");
sheet(
  "Historical Campaign",
  "Reported totals. Research overlap is unknown. October 2 to October 10 was the time to agreement.",
  ["Measure", "Reported"],
  [
    ["Research pool", 100],
    ["Pitches", 250],
    ["Positive replies", 55],
    ["Meetings", 45],
    ["Customers", 1],
    ["Revenue USD", 800],
    ["Elapsed days", 8],
  ],
);
sheet(
  "Prospect Database",
  "Future accounts only. Use unique identifiers and omit private contact details.",
  ["Account ID", "Market", "Industry", "Buyer role", "Next action"],
  series(() => [null, null, null, null, null]),
);
sheet(
  "Lead Scoring",
  "Enter ratings from 0 to 100. Weights follow the default CRM model.",
  ["Account", "Fit", "Need", "Access", "Potential", "Urgency", "Score"],
  series((n) => [
    `=IF('Prospect Database'!B${n}="","",'Prospect Database'!B${n})`,
    null,
    null,
    null,
    null,
    null,
    `=IF(COUNT(C${n}:G${n})=5,C${n}*0.25+D${n}*0.25+E${n}*0.15+F${n}*0.2+G${n}*0.15,"")`,
  ]),
);
sheet(
  "Qualification",
  "BANT • record evidence and outstanding questions.",
  ["Account", "Budget", "Authority", "Need", "Timing"],
  series(() => [null, null, null, null, null]),
);
sheet(
  "Activity Tracker",
  "One row per event. Use ISO dates.",
  ["Account", "Date", "Event", "Outcome", "Follow-up"],
  series(() => [null, null, null, null, null]),
);
const pipe = sheet(
  "Sales Pipeline",
  "Use Open, Won or Lost for status. Enter probability as a percentage.",
  ["Opportunity", "Status", "USD", "Probability", "Stage", "Weighted open USD"],
  series((n) => [
    null,
    null,
    null,
    null,
    null,
    `=IF(C${n}="Open",D${n}*E${n},0)`,
  ]),
);
pipe("E6:E17").setNumberFormat("0%");
const conversion = sheet(
  "Conversion Analysis",
  "Each ratio uses 250 outreach proposals as the denominator.",
  ["Measure", "Per pitch"],
  ["Positive replies", "Meetings", "Customers"].map((label, i) => [
    label,
    `='Historical Campaign'!C${8 + i}/'Historical Campaign'!C7`,
  ]),
);
conversion("C6:C8").setNumberFormat("0.0%");
const forecast = sheet(
  "Revenue Forecast",
  "Illustrative independent monthly volumes. Edit C–F to test alternative assumptions.",
  [
    "Month",
    "Pitches",
    "Response",
    "Close per reply",
    "Deal USD",
    "Expected USD",
  ],
  series((n) => [n - 5, 250, 0.22, 0.02, 800, `=C${n}*D${n}*E${n}*F${n}`]),
);
forecast("D6:E17").setNumberFormat("0.0%");
forecast("C6:F17").format.fill = "#FFF1CB";
sheet(
  "Scenario Analysis",
  "Month one economics with alternate close rates.",
  ["Case", "Close fraction", "Expected USD"],
  ["Conservative", "Base", "Aggressive"].map((x, i) => [
    x,
    0.01 * (i + 1),
    `='Revenue Forecast'!C6*'Revenue Forecast'!D6*C${6 + i}*'Revenue Forecast'!F6`,
  ]),
);
sheet(
  "Pricing and Negotiation",
  "Practice scenario. Change price, hours or direct hourly cost.",
  ["Option", "Price USD", "Hours", "USD per hour", "Gross USD"],
  [
    ["Standard", 800, 40, 12, "=C6-D6*E6"],
    ["Discount", 600, 40, 12, "=C7-D7*E7"],
    ["Revisions", 600, 48, 12, "=C8-D8*E8"],
  ],
);
sheet(
  "Customer Acquisition Cost",
  "Supply acquisition costs and won accounts for the same period.",
  ["Period", "Spend USD", "Customers", "CAC USD"],
  series((n) => [
    n - 5,
    null,
    null,
    `=IF(AND(ISNUMBER(C${n}),D${n}>0),C${n}/D${n},"")`,
  ]),
);
sheet(
  "Profitability",
  "Enter revenue and costs for the same month. Missing costs leave contribution blank.",
  [
    "Period",
    "Sales USD",
    "Direct costs USD",
    "Acquisition USD",
    "Contribution USD",
  ],
  series((n) => [
    n - 5,
    null,
    null,
    null,
    `=IF(COUNT(C${n}:E${n})=3,C${n}-D${n}-E${n},"")`,
  ]),
);
sheet(
  "Campaign Comparison",
  "Enter only observed second campaign results.",
  ["Activity", "Campaign 01", "Campaign 02", "Change"],
  ["Pitches", "Replies", "Meetings", "Customers", "Revenue USD"].map((x, i) => [
    x,
    "='Historical Campaign'!C" + (7 + i),
    null,
    `=IF(ISNUMBER(D${6 + i}),D${6 + i}-C${6 + i},"")`,
  ]),
);
const sensitivity = sheet(
  "Sensitivity Analysis",
  "Month one expected USD. Response rates run down the rows and close rates across columns.",
  ["Response / close", 0.01, 0.02, 0.03],
  [0.15, 0.22, 0.3].map((x, i) => [
    x,
    ...["C", "D", "E"].map(
      (c) => `='Revenue Forecast'!C6*'Revenue Forecast'!F6*B${6 + i}*${c}5`,
    ),
  ]),
);
sensitivity("B6:B8").setNumberFormat("0%");
sensitivity("C5:E5").setNumberFormat("0%");
sheet(
  "Data Dictionary",
  "Inputs and units",
  ["Field", "Meaning"],
  [
    ["Pitch", "Initial LinkedIn outreach proposal"],
    ["Probability", "Fraction from 0 to 1"],
    ["Direct cost", "Delivery expense before acquisition spend"],
    ["Expected revenue", "Pitches × response × close per reply × price"],
  ],
);
sheet(
  "Validation Checks",
  "Review changes against owner-reported figures and probability limits.",
  ["Test", "Status"],
  [
    [
      "Historical revenue",
      '=IF(\'Historical Campaign\'!C11=800,"OK","Review")',
    ],
    ["Pitch volume", '=IF(\'Historical Campaign\'!C7=250,"OK","Review")'],
    [
      "Pipeline probability",
      "=IF(AND(MIN('Sales Pipeline'!E6:E17)>=0,MAX('Sales Pipeline'!E6:E17)<=1),\"OK\",\"Review\")",
    ],
    [
      "Forecast rates",
      "=IF(AND(MIN('Revenue Forecast'!D6:E17)>=0,MAX('Revenue Forecast'!D6:E17)<=1),\"OK\",\"Review\")",
    ],
  ],
);
book.worksheets.setActiveWorksheet("Executive Summary");
book.recalculate();
console.log(summary("C6:C11").values);
await (
  await SpreadsheetFile.exportXlsx(book)
).save(out + "Zero_to_Pipeline_Commercial_Intelligence.xlsx");
