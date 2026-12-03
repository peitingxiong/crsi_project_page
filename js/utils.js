/**
 * Shared helpers for the JSON-driven sections.
 *
 * Every section module follows the same pattern:
 *   Site.load("data/foo.json", "container-id", renderFn)
 * The section stays hidden unless its JSON file loads and contains data,
 * so removing/emptying a data file cleanly removes the section.
 */
const Site = {
  /**
   * Fetch a JSON data file. Returns null (instead of throwing) when the
   * file is missing or malformed so a broken file hides its section
   * rather than breaking the page. Errors are logged to the console.
   */
  async fetchJSON(path) {
    try {
      const res = await fetch(path, { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error(`Failed to load ${path}:`, err);
      return null;
    }
  },

  /**
   * Load a data file and render it into a container. Reveals the parent
   * <section> only when there is data to show.
   */
  async load(dataPath, containerId, render) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const data = await this.fetchJSON(dataPath);
    const isEmpty =
      data == null ||
      (Array.isArray(data) && data.length === 0) ||
      (typeof data === "object" && Object.keys(data).length === 0);
    if (isEmpty) return;

    render(container, data);
    const section = container.closest("section");
    if (section) section.hidden = false;
  },

  /** Create an element with a class and optional text content. */
  el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  },

  /** Append children (strings become text nodes); returns the parent. */
  add(parent, ...kids) {
    kids.flat().forEach((k) => {
      if (k == null) return;
      parent.appendChild(typeof k === "string" ? document.createTextNode(k) : k);
    });
    return parent;
  },

  /** Section heading + optional intro paragraph. */
  head(container, heading, intro) {
    if (heading) container.appendChild(this.el("h2", "section-title", heading));
    if (intro) container.appendChild(this.el("p", "section-intro", intro));
  },

  /** A muted, looping, lazily-played video. */
  video(src, label) {
    const v = document.createElement("video");
    v.src = src.includes("#") ? src : src + "#t=0.5"; // show a real frame before play
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.controls = true;
    v.preload = "metadata";
    if (label) v.setAttribute("aria-label", label);
    return v;
  },

  /** Render "π0.5" / "π0" inside a label as π with a subscript; returns a DocumentFragment. */
  piText(label) {
    const f = document.createDocumentFragment();
    String(label).split(/(π0\.5|π0)/).forEach((part) => {
      const m = part.match(/^π(0(?:\.5)?)$/);
      if (!m) { if (part) f.appendChild(document.createTextNode(part)); return; }
      f.appendChild(document.createTextNode("π"));
      f.appendChild(this.el("sub", null, m[1]));
    });
    return f;
  },

  /**
   * Paper-style (booktabs) results table.
   * spec: {caption, note, perBlock, tasks: [{key, name}], rows: [{label, mark?, values: {taskKey: {v, c?}}}]}
   * The best value in each column is bold; tasks are split into blocks of `perBlock` columns.
   */
  paperTable(spec) {
    const fig = this.el("figure", "rtable");
    if (spec.caption) fig.appendChild(this.el("figcaption", "rtable-cap", spec.caption));
    const per = spec.perBlock || 3;
    for (let i = 0; i < spec.tasks.length; i += per) {
      const tasks = spec.tasks.slice(i, i + per);
      const t = this.el("table", "rtable-block");
      const thead = this.el("thead");
      const hr = this.el("tr");
      hr.appendChild(this.el("th", "rt-method", "Method"));
      tasks.forEach((k) => hr.appendChild(this.el("th", null, k.name)));
      thead.appendChild(hr);
      t.appendChild(thead);
      const tb = this.el("tbody");
      spec.rows.forEach((r, ri) => {
        const tr = this.el("tr", r.group ? "rt-group" : null);
        const th = this.el("th", "rt-method" + (ri === 0 ? " rt-ours" : ""));
        th.appendChild(this.piText(r.label));
        if (r.mark) th.appendChild(this.el("sup", "rt-mark", r.mark));
        tr.appendChild(th);
        tasks.forEach((k) => {
          const x = r.values[k.key];
          const best = Math.max(...spec.rows.map((y) => (y.values[k.key] ? y.values[k.key].v : -1)));
          const td = this.el("td", x && x.v === best ? "rt-best" : null);
          if (!x) td.appendChild(this.el("span", "rt-cnt", "—"));
          else {
            td.appendChild(this.el("span", "rt-val", x.text ?? String(x.v)));
            if (x.c) td.appendChild(this.el("span", "rt-cnt", `(${x.c})`));
          }
          tr.appendChild(td);
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      fig.appendChild(t);
    }
    if (spec.note) fig.appendChild(this.el("p", "rtable-note", spec.note));
    return fig;
  },

  /** Create an external link (opens in a new tab). */
  link(href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  },
};

// Mobile nav toggle
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (!nav || !toggle) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll(".nav-links a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
});
