/* Results: renders data/results.json (Table 2: CRSI vs. DuoMind; optional per-task detail table). */
Site.load("data/results.json", "results-container", (el, d) => {
  Site.head(el, d.heading, d.intro);

  // Table 2: CRSI vs. DuoMind (paper numbers), same task columns as Table 1.
  if (d.compare && d.tasks?.length) {
    const names = { hang_bag: "Hang Bag", cook_pot: "Cook Pot", put_object_cabinet: "Put Object Cabinet", clean_table: "Clean Table",
      prepare_snack: "Prepare Snack", exchange_bread: "Exchange Bread", food_serve: "Food Serve" };
    const tasks = d.tasks.map((t) => ({ key: t.task, name: names[t.task] || t.task }));
    const rows = d.compare.rows.map((r) => ({
      label: r.label,
      mark: r.mark,
      values: Object.fromEntries(d.tasks.map((t) => {
        if (r.key === "crsi") return [t.task, { v: Math.round((100 * t.agent.ok) / t.agent.n), c: `${t.agent.ok}/${t.agent.n}` }];
        const x = d.compare.values[t.task]?.[r.key];
        return [t.task, x == null ? null : { v: x, text: x.toFixed(2) }];
      })),
    }));
    el.appendChild(Site.paperTable({ caption: d.compare.caption, note: d.compare.note, perBlock: d.compare.perBlock, tasks, rows }));
  }

  // Per-task detail table (steps, notes); shown only when showDetail is true.
  if (d.showDetail && d.tasks?.length) {
    const wrap = Site.el("div", "matrix-wrap");
    const t = Site.el("table", "tasks");
    const hr = Site.el("tr");
    ["任务", "CRSI agent", "纯 VLA", "平均步数", "备注"].forEach((h) => hr.appendChild(Site.el("th", null, h)));
    const thead = Site.el("thead");
    thead.appendChild(hr);
    t.appendChild(thead);
    const tb = Site.el("tbody");
    const score = (x, cls) => {
      const td = Site.el("td", "t-score " + cls);
      if (!x) { td.appendChild(Site.el("span", "t-na", "未测")); return td; }
      td.appendChild(Site.el("span", "t-frac", `${x.ok} / ${x.n}`));
      const bar = Site.el("span", "t-bar");
      for (let i = 0; i < x.n; i++) bar.appendChild(Site.el("span", i < x.ok ? "on" : null));
      td.appendChild(bar);
      if (x.limit) td.appendChild(Site.el("span", "t-limit", `上限 ${x.limit} 步`));
      return td;
    };
    d.tasks.forEach((r) => {
      const tr = Site.el("tr");
      const name = Site.el("td", "t-name");
      name.appendChild(Site.el("span", "t-id", r.task));
      name.appendChild(Site.el("span", "t-zh", r.version));
      tr.appendChild(name);
      tr.appendChild(score(r.agent, "t-agent"));
      tr.appendChild(score(r.vla, "t-vla"));
      tr.appendChild(Site.el("td", "t-steps", r.steps ?? "—"));
      tr.appendChild(Site.el("td", "t-note", r.note || ""));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    el.appendChild(wrap);
    if (d.tasksNote) el.appendChild(Site.el("p", "caption", d.tasksNote));
    if (d.detailTitle) el.appendChild(Site.el("h3", "sub-title", d.detailTitle));
    if (d.detailIntro) el.appendChild(Site.el("p", "caption", d.detailIntro));
  }

  if (d.stats?.length) {
    const g = Site.el("div", "stat-row");
    d.stats.forEach((s) => {
      const c = Site.el("div", "stat");
      c.appendChild(Site.el("span", "stat-val", s.value));
      c.appendChild(Site.el("span", "stat-lab", s.label));
      g.appendChild(c);
    });
    el.appendChild(g);
  }

  if (d.rows?.length && d.stages?.length) {
    const n = d.stages.length;
    const wrap = Site.el("div", "matrix-wrap");
    const t = Site.el("table", "matrix");
    const thead = Site.el("thead");
    const hr = Site.el("tr");
    hr.appendChild(Site.el("th", "m-seed", "seed"));
    hr.appendChild(Site.el("th", "m-cond", ""));
    d.stages.forEach((s, i) => hr.appendChild(Site.el("th", "m-stage", `${i + 1}. ${s}`)));
    thead.appendChild(hr);
    t.appendChild(thead);
    const tb = Site.el("tbody");
    d.rows.forEach((r) => {
      [["vla", "纯 VLA"], ["agent", "CRSI"]].forEach(([k, label], j) => {
        const tr = Site.el("tr", j === 0 ? "m-first" : "m-second");
        if (j === 0) {
          const th = Site.el("th", "m-seed", String(r.seed));
          th.rowSpan = 2;
          tr.appendChild(th);
        }
        tr.appendChild(Site.el("td", "m-cond m-" + k, label));
        for (let i = 0; i < n; i++) {
          const td = Site.el("td", "m-cell");
          const dot = Site.el("span", "cell");
          if (i < r[k]) dot.classList.add("done", "done-" + k);
          else if (i === r[k]) dot.classList.add("stall");
          dot.title = i < r[k] ? "已完成" : i === r[k] ? "卡在这里" : "未到达";
          td.appendChild(dot);
          tr.appendChild(td);
        }
        tb.appendChild(tr);
      });
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    el.appendChild(wrap);
    if (d.legendNote) el.appendChild(Site.el("p", "caption", d.legendNote));
  }

  const row = Site.el("div", "split");
  if (d.breakdown?.length) {
    const b = Site.el("div", "breakdown");
    b.appendChild(Site.el("h3", "sub-title", d.breakdownTitle));
    const max = Math.max(...d.breakdown.map((x) => x.count));
    const total = d.breakdown.reduce((a, x) => a + x.count, 0);
    d.breakdown.forEach((x) => {
      const r = Site.el("div", "bar-row");
      r.appendChild(Site.el("span", "bar-label", x.label));
      const track = Site.el("span", "bar-track");
      const fill = Site.el("span", "bar-fill");
      fill.style.width = (100 * x.count) / max + "%";
      track.appendChild(fill);
      r.appendChild(track);
      r.appendChild(Site.el("span", "bar-val", `${x.count}/${total}`));
      r.appendChild(Site.el("span", "bar-seeds", "seed " + x.seeds));
      b.appendChild(r);
    });
    row.appendChild(b);
  }
  if (d.notes?.length) {
    const nbox = Site.el("div", "notes");
    nbox.appendChild(Site.el("h3", "sub-title", d.notesTitle));
    d.notes.forEach((x) => {
      const c = Site.el("div", "note");
      c.appendChild(Site.el("p", "note-title", x.title));
      c.appendChild(Site.el("p", null, x.text));
      nbox.appendChild(c);
    });
    row.appendChild(nbox);
  }
  if (row.childNodes.length) el.appendChild(row);
});
