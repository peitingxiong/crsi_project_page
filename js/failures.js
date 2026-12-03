/* Failures: renders data/failures.json (every agent failure: video + one-line reason). */
Site.load("data/failures.json", "failures-container", (el, d) => {
  Site.head(el, d.heading, d.intro);
  const g = Site.el("div", "fail-grid");
  (d.items || []).forEach((it) => {
    const f = Site.el("figure", "pair-panel fail-card");
    const top = Site.el("div", "pair-head");
    top.appendChild(Site.el("span", "pair-label", `${it.task} · seed ${it.seed}`));
    top.appendChild(Site.el("span", "badge badge-fail", "失败"));
    f.appendChild(top);
    f.appendChild(Site.video(it.video, `${it.task} seed ${it.seed}`));
    f.appendChild(Site.el("figcaption", "fail-reason", it.reason));
    g.appendChild(f);
  });
  el.appendChild(g);
});
