/* RPent comparison: renders data/rpent.json (protocol, headline numbers, cost table, per-seed table, replays, findings). */
Site.load("data/rpent.json", "rpent-container", (el, d) => {
  Site.head(el, d.heading, d.intro);

  if (d.protocol?.length) {
    const g = Site.el("div", "rp-compare");
    d.protocol.forEach((p, i) => {
      const c = Site.el("div", "rp-card" + (i === 0 ? " is-ours" : ""));
      c.appendChild(Site.el("p", "rp-card-title", p.title));
      if (p.score) c.appendChild(Site.el("p", "rp-card-score", p.score));
      c.appendChild(Site.el("p", "rp-card-text", p.text));
      g.appendChild(c);
    });
    el.appendChild(g);
  }
  if (d.shared) el.appendChild(Site.el("p", "rp-shared", d.shared));

  const table = (caption, columns, rows, notes) => {
    const fig = Site.el("figure", "rtable");
    if (caption) fig.appendChild(Site.el("figcaption", "rtable-cap", caption));
    const t = Site.el("table", "rtable-block cost-table");
    const thead = Site.el("thead");
    const hr = Site.el("tr");
    columns.forEach((c, i) => hr.appendChild(Site.el("th", i === 0 ? "rt-method" : null, c)));
    thead.appendChild(hr);
    t.appendChild(thead);
    const tb = Site.el("tbody");
    rows.forEach((r) => {
      const tr = Site.el("tr");
      r.forEach((v, i) => {
        const cell = Site.el(i === 0 ? "th" : "td", i === 0 ? "rt-method" : null);
        if (v && typeof v === "object") {
          cell.appendChild(Site.el("span", v.ok ? "rp-ok" : "rp-bad", v.text));
          if (v.sub) cell.appendChild(Site.el("span", "rt-cnt", v.sub));
        } else cell.textContent = v;
        tr.appendChild(cell);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    fig.appendChild(t);
    (notes || []).forEach((n) => fig.appendChild(Site.el("p", "rtable-note", n)));
    return fig;
  };

  if (d.cost) el.appendChild(table(d.cost.caption, d.cost.columns, d.cost.rows, d.cost.notes));
  if (d.timing) el.appendChild(table(d.timing.caption, d.timing.columns, d.timing.rows, d.timing.notes));
  if (d.arms) el.appendChild(table(d.arms.caption, d.arms.columns, d.arms.rows, d.arms.notes));

  if (d.seeds?.rows?.length) {
    const cell = (steps, note) => (steps != null ? { ok: true, text: "✓", sub: ` ${steps}` } : { ok: false, text: "✗", sub: ` ${note || ""}` });
    const rows = d.seeds.rows.map((r) => [`seed ${r.seed}`, cell(r.crsi, r.crsiNote), cell(r.rpent, r.rpentNote)]);
    el.appendChild(table(d.seeds.caption, ["Seed", "CRSI", "RPent"], rows));
  }

  if (d.videos?.items?.length) {
    el.appendChild(Site.el("h3", "sub-title rp-sub", d.videos.title));
    if (d.videos.intro) el.appendChild(Site.el("p", "caption", d.videos.intro));
    const tabs = Site.el("div", "task-tabs");
    const stage = Site.el("div", "pair rp-pair");
    const panel = (side, name, cls) => {
      const p = Site.el("figure", "pair-panel " + cls);
      const top = Site.el("div", "pair-head");
      top.appendChild(Site.el("span", "pair-label", name));
      top.appendChild(Site.el("span", "badge badge-" + side.outcome, side.outcome === "success" ? "成功" : "失败"));
      p.appendChild(top);
      const v = Site.video(side.video, name);
      v.autoplay = true;
      p.appendChild(v);
      p.appendChild(Site.el("figcaption", null, side.caption));
      return p;
    };
    const show = (it, btn) => {
      tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === btn));
      stage.replaceChildren(...[panel(it.rpent, "RPent", "is-base"), it.crsi && panel(it.crsi, "CRSI", "is-ours")].filter(Boolean));
    };
    d.videos.items.forEach((it, i) => {
      const b = Site.el("button", "task-tab", it.label);
      b.addEventListener("click", () => show(it, b));
      tabs.appendChild(b);
      if (i === 0) show(it, b);
    });
    Site.add(el, tabs, stage);
  }

  if (d.findings?.length) {
    const nbox = Site.el("div", "notes rp-findings");
    nbox.appendChild(Site.el("h3", "sub-title", d.findingsTitle));
    d.findings.forEach((x) => {
      const c = Site.el("div", "note");
      c.appendChild(Site.el("p", "note-title", x.title));
      c.appendChild(Site.el("p", null, x.text));
      nbox.appendChild(c);
    });
    el.appendChild(nbox);
  }
});
