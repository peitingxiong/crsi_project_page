/* Hero: renders data/project.json (title, authors, tags, links, footer). */
Site.load("data/project.json", "hero-container", (el, p) => {
  document.title = p.shortName ? `${p.shortName}：${p.title}` : p.title;
  const navName = document.getElementById("nav-name");
  if (navName) navName.textContent = p.shortName || "";

  if (p.eyebrow) el.appendChild(Site.el("p", "hero-eyebrow", p.eyebrow));
  const h1 = Site.el("h1", "hero-title");
  if (p.titleAccent) {
    h1.appendChild(Site.el("span", "accent", p.titleAccent));
    h1.appendChild(document.createElement("br"));
  }
  h1.appendChild(document.createTextNode(p.title));
  el.appendChild(h1);
  if (p.summary) el.appendChild(Site.el("p", "hero-summary", p.summary));

  if (p.authors?.length) {
    const a = Site.el("p", "hero-authors");
    p.authors.forEach((au) => {
      const s = Site.el("span", "author");
      s.appendChild(au.url ? Site.link(au.url, au.name) : document.createTextNode(au.name));
      if (au.affiliation) s.appendChild(Site.el("sup", null, String(au.affiliation)));
      a.appendChild(s);
    });
    el.appendChild(a);
  }
  if (p.affiliations?.length) {
    const aff = Site.el("p", "hero-affil");
    p.affiliations.forEach((x, i) => {
      const s = Site.el("span");
      s.appendChild(Site.el("sup", null, String(i + 1)));
      s.appendChild(document.createTextNode(x));
      aff.appendChild(s);
    });
    el.appendChild(aff);
  }
  if (p.note) el.appendChild(Site.el("p", "hero-note", p.note));
  if (p.tags?.length) {
    const t = Site.el("div", "hero-tags");
    p.tags.forEach((x, i) => t.appendChild(Site.el("span", "tag" + (i === 1 ? " tag-warm" : ""), x)));
    el.appendChild(t);
  }
  if (p.links?.length) {
    const l = Site.el("div", "hero-links");
    p.links.forEach((x) => {
      const a = Site.el("a", "btn btn-" + (x.style || "secondary"), x.label);
      a.href = x.url;
      if (!x.url.startsWith("#")) { a.target = "_blank"; a.rel = "noopener"; }
      l.appendChild(a);
    });
    el.appendChild(l);
  }
  const scroll = Site.el("a", "hero-scroll", "向下滚动");
  scroll.href = "#overview";
  el.appendChild(scroll);

  const footer = document.getElementById("site-footer");
  if (footer && p.footer) footer.textContent = p.footer;
});
