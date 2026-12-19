import { Workbook, SpreadsheetFile } from "@oai/artifact-tool";
const models = [
  [
    "Lead qualification",
    [
      "Account",
      "Fit /100",
      "Need /100",
      "Access /100",
      "Potential /100",
      "Urgency /100",
      "Weighted /100",
    ],
    "Rate each dimension from 0 to 100. Weights are 25%, 25%, 15%, 20% and 15%.",
    ['IF(COUNT(C@:G@)=5,C@*0.25+D@*0.25+E@*0.15+F@*0.2+G@*0.15,"")'],
  ],
  [
    "Pricing negotiation",
    [
      "Scope",
      "List USD",
      "Discount %",
      "Cost USD",
      "Net USD",
      "Gross USD",
      "Margin %",
    ],
    "Enter discount as a percentage. Cost includes direct delivery expenses.",
    [
      'IF(COUNT(C@:D@)=2,C@*(1-D@),"")',
      'IF(COUNT(C@:E@)=3,F@-E@,"")',
      'IFERROR(G@/F@,"")',
    ],
  ],
  [
    "Pipeline report",
    ["Account", "Stage", "Value USD", "Win chance %", "Weighted USD"],
    "Include open opportunities only. Enter a probability such as 40%.",
    ['IF(COUNT(D@:E@)=2,D@*E@,"")'],
  ],
  [
    "Revenue forecast",
    [
      "Month",
      "Pitches",
      "Reply %",
      "Close / reply %",
      "Deal USD",
      "Expected wins",
      "Revenue USD",
    ],
    "Expected value before costs. Enter rates as percentages. Use one row per month.",
    ['IF(COUNT(C@:E@)=3,C@*D@*E@,"")', 'IF(COUNT(C@:F@)=4,G@*F@,"")'],
  ],
];
for (const [name, columns, hint, formulas] of models) {
  const book = Workbook.create(),
    s = book.worksheets.add("Plan"),
    r = (address) => s.getRange(address);
  const letter = (i) => String.fromCharCode(66 + i),
    end = letter(columns.length - 1),
    first = letter(columns.length - formulas.length);
  r("B2").values = [[name + " · Zero to Pipeline"]];
  r("B2").format.font = { size: 14, bold: true, color: "#176B52" };
  r("B3").values = [[hint]];
  r("B4").values = [
    [
      "Reusable worksheet · Edit the yellow cells. Calculated results appear on the right.",
    ],
  ];
  r("B6:" + end + "6").values = [columns];
  r("B6:" + end + "6").format.fill = "#232826";
  r("B6:" + end + "6").format.font = { bold: true, color: "#FFFFFF" };
  r("B6:" + end + "26").format.columnWidth = 20;
  r("B6:" + end + "26").format.rowHeight = 22;
  r("B7:" + letter(columns.length - formulas.length - 1) + "26").format.fill =
    "#FFF1CB";
  r(first + "7:" + end + "26").formulas = Array.from({ length: 20 }, (_, i) =>
    formulas.map((f) => "=" + f.replaceAll("@", String(i + 7))),
  );
  columns.forEach((label, i) => {
    const cells = r(letter(i) + "7:" + letter(i) + "26");
    if (label.includes("%")) cells.setNumberFormat("0.0%");
    if (label.includes("USD")) cells.setNumberFormat('"$"#,##0.00');
  });
  s.freezePanes.freezeRows(6);
  book.recalculate();
  await (
    await SpreadsheetFile.exportXlsx(book)
  ).save("dist/reports/" + name.replaceAll(" ", "-") + ".xlsx");
}
