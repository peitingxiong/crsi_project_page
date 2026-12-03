/* Cost: renders data/cost.json (per-episode token use and wall time) as a paper-style table. */
Site.load("data/cost.json", "cost-container", (el, d) => {
  Site.head(el, d.heading, d.intro);
  const fig = Site.el("figure", "rtable");
  if (d.caption) fig.appendChild(Site.el("figcaption", "rtable-cap", d.caption));
  const t = Site.el("table", "rtable-block cost-table");
  const thead = Site.el("thead");
  const hr = Site.el("tr");
  d.columns.forEach((c, i) => hr.appendChild(Site.el("th", i === 0 ? "rt-method" : null, c)));
  thead.appendChild(hr);
  t.appendChild(thead);
  const tb = Site.el("tbody");
  // Largest value in each column (task rows only, not the average row) is bold.
  const taskRows = d.avgLast ? d.rows.slice(0, -1) : d.rows;
  const colMax = d.columns.map((_, i) => (i === 0 ? null : Math.max(...taskRows.map((r) => parseFloat(r[i])))));
  d.rows.forEach((r, ri) => {
    const tr = Site.el("tr", d.avgLast && ri === d.rows.length - 1 ? "cost-avg" : null);
    const isTask = !(d.avgLast && ri === d.rows.length - 1);
    r.forEach((v, i) => {
      const max = isTask && i > 0 && parseFloat(v) === colMax[i];
      tr.appendChild(Site.el(i === 0 ? "th" : "td", i === 0 ? "rt-method" : max ? "rt-best rt-val" : null, v));
    });
    tb.appendChild(tr);
  });
  t.appendChild(tb);
  fig.appendChild(t);
  (d.notes || []).forEach((n) => fig.appendChild(Site.el("p", "rtable-note", n)));
  el.appendChild(fig);
});
