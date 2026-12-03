/* Rollouts: renders data/gallery.json as task tabs, one representative seed per task (side-by-side videos). */
Site.load("data/gallery.json", "gallery-container", (el, d) => {
  Site.head(el, d.heading, d.intro);
  const tasks = d.tasks || [];
  if (!tasks.length) return;
  const taskTabs = Site.el("div", "task-tabs");
  const label = Site.el("p", "seed-label");
  const stage = Site.el("div", "pair");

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

  const show = (t, btn) => {
    taskTabs.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === btn));
    label.textContent = `${t.task} · seed ${t.seed}`;
    stage.replaceChildren(panel(t.agent, "CRSI agent 监督", "is-ours"), panel(t.vla, "纯 VLA", "is-base"));
  };

  tasks.forEach((t, i) => {
    const b = Site.el("button", "task-tab", t.task);
    b.addEventListener("click", () => show(t, b));
    taskTabs.appendChild(b);
    if (i === 0) show(t, b);
  });

  Site.add(el, taskTabs, label, stage);
});
