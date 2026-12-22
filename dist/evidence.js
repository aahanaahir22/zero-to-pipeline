"use strict";
const filters = [...document.querySelectorAll("[data-filter]")];
const records = [...document.querySelectorAll("[data-stage]")];
for (const button of filters) button.addEventListener("click", () => {
  const filter = button.dataset.filter;
  filters.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  let count = 0;
  records.forEach(record => {
    record.hidden = filter !== "all" && record.dataset.stage !== filter;
    if (!record.hidden) count++;
  });
  document.getElementById("ev-count").textContent = count + (count === 1 ? " record" : " records");
});
