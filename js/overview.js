/* Overview: renders data/overview.json (text, CRSI flow diagram, Table 1). */
const FLOW_SVG = `
<svg class="flow" viewBox="0 0 900 520" role="img" aria-label="CRSI 框架流程图">
  <defs>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" class="f-arrowhead"/>
    </marker>
  </defs>
  <!-- lanes -->
  <rect class="f-lane" x="150" y="96" width="740" height="136" rx="14"/>
  <rect class="f-lane" x="150" y="296" width="740" height="136" rx="14"/>
  <text class="f-lane-label" x="40" y="170">左臂</text>
  <text class="f-lane-label" x="40" y="370">右臂</text>

  <!-- before the episode -->
  <rect class="f-box f-off" x="170" y="16" width="150" height="48" rx="10"/>
  <text class="f-t" x="245" y="45">专家示范</text>
  <rect class="f-box f-off" x="360" y="16" width="170" height="48" rx="10"/>
  <text class="f-t" x="445" y="38">任务卡</text><text class="f-s" x="445" y="55">agent 自己写</text>
  <line class="f-line" x1="320" y1="40" x2="358" y2="40" marker-end="url(#ar)"/>
  <line class="f-line" x1="445" y1="64" x2="445" y2="118" marker-end="url(#ar)"/>

  <!-- one lane per arm -->
  ${[160, 360].map((c) => `
  <rect class="f-box" x="170" y="${c - 28}" width="150" height="56" rx="10"/>
  <text class="f-t" x="245" y="${c - 4}">观测</text><text class="f-s" x="245" y="${c + 14}">RGB-D + 本臂状态</text>
  <rect class="f-box f-agent" x="360" y="${c - 40}" width="170" height="80" rx="12"/>
  <text class="f-t f-t-agent" x="445" y="${c - 12}">Agent</text>
  <text class="f-s" x="445" y="${c + 8}">on_track / stuck</text><text class="f-s" x="445" y="${c + 24}">/ off_track</text>
  <rect class="f-box f-vla" x="580" y="${c - 56}" width="150" height="46" rx="10"/>
  <text class="f-t" x="655" y="${c - 28}">冻结 VLA π0.5</text>
  <rect class="f-box" x="580" y="${c + 10}" width="150" height="46" rx="10"/>
  <text class="f-t" x="655" y="${c + 38}">工具</text>
  <rect class="f-box" x="770" y="${c - 28}" width="110" height="56" rx="10"/>
  <text class="f-t" x="825" y="${c + 6}">手臂</text>
  <line class="f-line" x1="320" y1="${c}" x2="358" y2="${c}" marker-end="url(#ar)"/>
  <line class="f-line" x1="530" y1="${c - 15}" x2="578" y2="${c - 33}" marker-end="url(#ar)"/>
  <line class="f-line" x1="530" y1="${c + 15}" x2="578" y2="${c + 33}" marker-end="url(#ar)"/>
  <text class="f-edge" x="553" y="${c - 32}">指令</text>
  <text class="f-edge" x="553" y="${c + 44}">卡住时</text>
  <line class="f-line" x1="730" y1="${c - 33}" x2="768" y2="${c - 10}" marker-end="url(#ar)"/>
  <line class="f-line" x1="730" y1="${c + 33}" x2="768" y2="${c + 10}" marker-end="url(#ar)"/>`).join("")}

  <!-- peer messages -->
  <line class="f-line f-msg" x1="445" y1="202" x2="445" y2="318" marker-start="url(#ar)" marker-end="url(#ar)"/>
  <text class="f-edge f-edge-l" x="456" y="265">消息</text>

  <!-- after the episode -->
  <rect class="f-box f-off" x="360" y="456" width="170" height="48" rx="10"/>
  <text class="f-t" x="445" y="478">带计分的记忆</text><text class="f-s" x="445" y="495">有帮助 +1，有害 −2</text>
  <rect class="f-box f-off" x="580" y="456" width="150" height="48" rx="10"/>
  <text class="f-t" x="655" y="485">每局复盘</text>
  <line class="f-line" x1="580" y1="480" x2="532" y2="480" marker-end="url(#ar)"/>
  <line class="f-line f-dash" x1="445" y1="456" x2="445" y2="402" marker-end="url(#ar)"/>
</svg>`;

Site.load("data/overview.json", "overview-container", (el, d) => {
  Site.head(el, d.heading);
  (d.paragraphs || []).forEach((t) => el.appendChild(Site.el("p", "prose", t)));

  const flow = Site.el("figure", "flow-fig");
  if (d.flowTitle) flow.appendChild(Site.el("figcaption", "rtable-cap", d.flowTitle));
  flow.insertAdjacentHTML("beforeend", FLOW_SVG);
  el.appendChild(flow);

  if (!d.glance?.length) return;
  const methods = d.methods || [{ key: "agent", label: "CRSI" }, { key: "vla", label: "VLA only" }];
  el.appendChild(Site.paperTable({
    caption: d.glanceTitle,
    perBlock: d.perBlock,
    note: d.glanceNote,
    tasks: d.glance.map((g) => ({ key: g.label, name: g.name || g.label })),
    rows: methods.map((m) => ({
      label: m.label,
      values: Object.fromEntries(d.glance.map((g) => [g.label,
        m.key === "agent" ? { v: g.rate, c: g.agentCount } : { v: g.vlaRate, c: g.vlaCount }])),
    })),
  }));
});
