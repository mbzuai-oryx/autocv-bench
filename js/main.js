{
const D = window.ACV;
const T = D.tasks;
const MS = ["Astra", "Fable", "Neon", "Muse"];
const MF = ["GPT-6 Astra", "Claude Fable 5.2", "Gemini 4 Neon", "Muse Wonder Full"];
const LOGO = ["openai", "claude", "gemini", "meta"];
const ML = i => `var(--m${i})`;
const MT = i => `var(--m${i}t)`;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const fmt = v => { const d = Math.abs(v) < 10 ? 2 : 1, f = 10 ** d; return (Math.sign(v) * Math.round(Math.abs(v) * f + 1e-7) / f).toFixed(d); };
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const bi = a => a.indexOf(Math.max(...a));
const pct = (v, a, b) => Math.max(0, Math.min(100, (v - a) / (b - a) * 100));
const svgDraw = (el, fn) => { const ro = new ResizeObserver(() => fn(el)); ro.observe(el); return () => fn(el); };
function seg(id, fn) {
  const el = document.getElementById(id);
  el.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    el.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    fn(b.dataset.k);
  });
  return el.querySelector("[aria-pressed=true]").dataset.k;
}
const mA = [0, 1, 2, 3].map(i => mean(T.map(t => t.sA[i])));
const mE = [0, 1, 2, 3].map(i => mean(T.map(t => t.sE[i])));
const mRef = mean(T.map(t => t.sRef)), mBase = mean(T.map(t => t.sBase));
const vcol = m => m >= 110 ? "var(--good)" : m >= 100 ? "light-dark(#4d9a5f,#78c48a)" : m >= 95 ? "light-dark(#c4861a,#e8b24f)" : "var(--bad)";
const vfill = m => m >= 110 ? "light-dark(#a9dcba,#2f6b45)" : m >= 100 ? "light-dark(#cde8cd,#3d6247)" : m >= 95 ? "light-dark(#f5dba0,#6e5726)" : "light-dark(#f4b6ad,#6e3730)";

const links = [...document.querySelectorAll(".site-nav a, .side-nav a")];
const secs = [...new Set(links.map(a => a.getAttribute("href")))].map(h => document.querySelector(h)).filter(Boolean);
const navIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = "#" + e.target.id;
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
secs.forEach(s => navIO.observe(s));

{
  const vo = $(".vo"), vtabs = [...vo.querySelectorAll(".vo-tabs button")], vimgs = [...vo.querySelectorAll(".vo-stage img")];
  const CAPS = ["<b>Build:</b> Before the first baseline, the model inspects raw samples and ground-truth masks to define the prediction target.",
                "<b>Audit:</b> Mid-run, it renders prediction overlays to find errors the metric hides: missed small vehicles and merged instances.",
                "<b>Refine:</b> It translates these observations into a pipeline change, and the missed vehicles are detected."];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, DUR = 4500;
  let cur = 0, timer = null, hover = false, seen = true;
  const show = i => {
    cur = i;
    vtabs.forEach((b, j) => { b.setAttribute("aria-selected", String(i === j)); const p = b.querySelector(".prog"); p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; });
    vimgs.forEach((im, j) => im.classList.toggle("on", i === j));
    $("#vo-cap").innerHTML = CAPS[i];
  };
  const tick = () => { clearTimeout(timer); if (!still && !hover && seen) timer = setTimeout(() => { show((cur + 1) % 3); tick(); }, DUR); };
  vo.style.setProperty("--dur", DUR + "ms");
  vtabs.forEach((b, i) => b.addEventListener("click", () => { show(i); tick(); }));
  vo.addEventListener("pointerenter", () => { hover = true; vo.classList.add("paused"); clearTimeout(timer); });
  vo.addEventListener("pointerleave", () => { hover = false; vo.classList.remove("paused"); show(cur); tick(); });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; vo.classList.toggle("paused", !seen); if (seen) { show(cur); tick(); } else clearTimeout(timer); }).observe(vo);
  if (still) vo.classList.add("paused");
  show(0); tick();
}

const IC = {
  perf: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  rank: '<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>',
  split: '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 7.5V9a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.5M12 12v4.5"/>',
  peak: '<path d="M3 20h18L14.5 7l-4 7-2.5-3.5z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const AP_PCT = k => mean(D.fig3[k].E);
const VIS = {
  perf: () => {
    const P = v => pct(v, 45, 80).toFixed(2) + "%", lo = Math.min(...mE), hi = Math.max(...mE);
    return `<div class="nl"><div class="ax"></div>${[50, 60, 70, 80].map(v => `<span class="tk" style="left:${P(v)}">${v}</span>`).join("")}
      <div class="band" style="left:${P(lo)};width:calc(${P(hi)} - ${P(lo)})"></div>
      <div class="mk" style="left:${P(mBase)};background:var(--coder)"></div><div class="lb" style="left:${P(mBase)}"><b style="color:var(--coder)">${mBase.toFixed(1)}</b>Coding Agent</div>
      <div class="mk" style="left:${P(mRef)};background:var(--human)"></div><div class="lb" style="left:calc(${P(mRef)} - 40px)"><b style="color:var(--human)">${mRef.toFixed(1)}</b>Human Expert</div>
      <div class="lb" style="left:calc(${P((lo + hi) / 2)} + 36px)"><b style="color:var(--expert)">${lo.toFixed(1)}–${hi.toFixed(1)}</b>Frontier Models</div>
      <div class="br" style="left:${P(mBase)};width:calc(${P(lo)} - ${P(mBase)})"></div><div class="brl" style="left:${P((mBase + lo) / 2)}">+${(lo - mBase).toFixed(0)} to +${(hi - mBase).toFixed(0)} points</div></div>`;
  },
  rank: () => {
    const col = (m, label, c) => { const o = [0, 1, 2, 3].sort((a, b) => m[b] - m[a]);
      return `<div><h5 style="--hc:${c}">${label}</h5><ol>${o.map((i, r) => `<li class="${r ? "" : "top"}" style="--c:${MT(i)};--cl:${ML(i)}"><span>${r + 1}</span><b>${MF[i]}</b><em>${m[i].toFixed(1)}</em></li>`).join("")}</ol></div>`; };
    return `<div class="rk">${col(mA, "Independent CV Agent", "var(--agent)")}${col(mE, "CV Expert", "var(--expert)")}</div>`;
  },
  split: () => {

    const g = (title, a, e, lo, hi, f, ticks, ft) => { const W = v => ((v - lo) / (hi - lo) * 100).toFixed(1) + "%";
      return `<div><h5>${title}</h5><div class="r"><span class="ag">Agent</span><span class="t"><i class="fa" style="width:${W(a)}"></i></span><b>${f(a)}</b></div>` +
        `<div class="r"><span class="ex">Expert</span><span class="t"><i class="fe" style="width:${W(e)}"></i></span><b>${f(e)}</b></div>` +
        `<div class="ax2">${ticks.map(t => `<span style="left:${W(t)}">${ft(t)}</span>`).join("")}</div></div>`; };
    return `<div class="pairs">${g("Mean Score", mean(mA), mean(mE), 66, 71, v => v.toFixed(1), [66, 67, 68, 69, 70, 71], v => v)}` +
      `${g("Mean Cost per Run", 16.19, 6.59, 0, 18, v => "$" + v.toFixed(2), [0, 5, 10, 15], v => "$" + v)}</div>`;
  },
  peak: () => {
    const rows = [["MMP-Free", "Training-Free Pipelines"], ["CMD", "Custom Model Design"], ["SMA-Std", "Single-Model Adaptation"], ["MMP-Train", "Trained Pipelines"], ["SMA-Shift", "Hidden Distribution Shift"]];
    const P = v => pct(v, 60, 130);
    return `<div class="apb">${rows.map(([k, n]) => { const v = AP_PCT(k); return `<div class="r"><span>${n}</span><div class="t"><i style="width:${P(v)}%;background:${vfill(v)};box-shadow:inset 0 0 0 1.5px ${vcol(v)}"></i><s style="left:${P(100)}%"></s></div><b>${v.toFixed(0)}%</b></div>`; }).join("")}<p class="cap">Group mean as % of the human reference, CV Expert (dashed line: 100%)</p></div>`;
  },
  compass: () => `<div class="dec4">${[
    ["Problem Reformulation", "Adapt inputs, prediction targets and decoding to the task", '<rect x="3" y="7" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="10.5" r="3.5"/><path d="M10.5 10.5h3.5M12.4 8.6l1.9 1.9-1.9 1.9"/>', [["openai", "Astra strongest"]]],
    ["Visual Representation", "Extract features that capture the cues the task depends on, at the right level of detail", '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>', [["gemini", "Neon most consistent"]]],
    ["Preserving Visual Detail", "Keep native resolution, physical scale and imaging invariants; avoid excessive downsampling", '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5M10.5 8v5"/>', [["claude", "Fable strongest"], ["meta", "Muse often loses detail"]]],
    ["Spatial Decomposition", "Crop or tile small, dense targets while keeping scene context where it matters", '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/><rect x="14" y="14" width="5" height="5" rx="1"/>', []],
  ].map(([n, s, ic, who]) => `<div><span class="dic"><svg viewBox="0 0 24 24">${ic}</svg></span><div><b>${n}</b><small>${s}</small>${who.length ? `<span class="who">${who.map(([l, t]) => l ? `<span><img src="assets/logos/${l}.png" alt="">${t}</span>` : `<span class="ex">${t}</span>`).join("")}</span>` : ""}</div></div>`).join("")}</div>`,
};
const FIND = [
  { c: "var(--acc)", ic: "perf", topic: "Performance", title: "Frontier Models Can Autonomously Build Strong Vision Solutions",
    pts: ["On training-free pipelines, custom model design and single-model adaptation, their solutions <b>match or exceed the human expert reference</b> on average.",
          "Problems with <b>hidden distribution shift</b> and <b>trained multi-stage pipelines</b> remain the hardest, below the human reference."],
    go: ["#results", "Overall Performance"] },
  { c: "var(--m2t)", ic: "rank", topic: "Rankings", title: "The Best Model Depends on the Setting",
    pts: ["<b>Fable</b> leads as an end-to-end Independent CV Agent; <b>Neon</b> leads as a CV Expert planner, topping all 8 task categories.",
          "The reversal separates CV reasoning from execution: Neon is the strongest CV scientist but is held back by coding and pacing when working alone."],
    go: ["#results", "Overall Performance"] },
  { c: "var(--expert)", ic: "split", topic: "Delegation", title: "From Agent to Expert: Same Quality at 59% Lower Cost",
    pts: ["Delegating the implementation to a fixed coding agent <b>keeps solution quality</b> (68.9 → 69.5) while <b>cutting development cost by 59%</b>.",
          "Astra keeps its score at <b>66% lower cost</b>; Muse <b>gains 2.5 points</b>, approaching the other models."],
    go: ["#results", "Overall Performance"] },
  { c: "var(--acc-2)", ic: "eye", topic: "Visual Oracle", title: "Vision Helps Improve Vision",
    shots: [["build.jpg", "Data Inspection", "Raw samples and labels, examined before the first baseline"],
            ["audit.jpg", "Prediction Auditing", "Rendered predictions reveal missed small cars the metric hides"],
            ["refine.jpg", "Visual-to-Code Action", "A pipeline change turns the missed cars into detections"]],
    pts: ["Frontier models act as <b>visual auditors of their own pipelines</b>, catching missed objects, faulty masks, label noise and test-time shift that scalar metrics hide.",
          "Most visual checks lead to a <b>concrete code or pipeline change</b>."],
    go: ["#oracle", "Vision Helps Improve Vision"] },
  { c: "#3d7ea6", ic: "compass", topic: "Methodology", title: "What Separates Strong Solutions Is Model Adaptation, Not Model Selection",
    lead: "Model choice is rarely the problem: even <b>75% of lower-performing runs</b> pick a suitable specialist model family. Strong and weak solutions differ in <b>how they adapt the chosen models</b>, through four decisions:" },
  { c: "var(--bad)", ic: "peak", topic: "Bottlenecks", title: "Hidden Test-Time Shift and Trained Pipelines Are the Most Challenging",
    pts: ["<b>85%</b> of problems involve distribution shift, yet only <b>~13%</b> of runs use explicit domain or test-time adaptation; most rely on standard fine-tuning.",
          "In trained pipelines, updating an upstream stage changes what downstream stages receive, so <b>errors propagate</b> to the final output."],
    go: ["#by-approach", "Results by Modeling Approach"] },
];
const fx = $("#fx"), fxDet = $("#fx-detail");
fx.insertAdjacentHTML("afterbegin", FIND.map((f, i) => `<button class="fx-item" type="button" id="fx-${i}" aria-controls="fx-detail" aria-expanded="${i === 0}" style="--c:${f.c};order:${i * 2}"><span class="fx-n">${String(i + 1).padStart(2, "0")}</span><span class="fx-ic"><svg viewBox="0 0 24 24">${IC[f.ic]}</svg></span><span><small>${f.topic}</small><b>${f.title}</b></span></button>`).join(""));
const fxItems = [...fx.querySelectorAll(".fx-item")];
function showFind(i) {
  const f = FIND[i];
  fxItems.forEach((b, j) => b.setAttribute("aria-expanded", String(i === j)));
  fxDet.style.setProperty("--c", f.c);
  fxDet.style.order = i * 2 + 1;
  fxDet.innerHTML = `<div class="fx-head"><svg class="fx-wm" viewBox="0 0 24 24" aria-hidden="true">${IC[f.ic]}</svg><span class="fx-ic big"><svg viewBox="0 0 24 24">${IC[f.ic]}</svg></span><div><div class="topic">${f.topic}</div><h3>${f.title}</h3></div></div>` +
    `<div class="fx-body">` + (f.lead ? `<p class="fx-lead">${f.lead}</p>` : "") +
    (f.shots ? `<div class="fx-shots">${f.shots.map(([img, n, s]) => `<figure><img src="assets/fig1/${img}" alt="${n}: ${s}"><figcaption><b>${n}</b><small>${s}</small></figcaption></figure>`).join("")}</div>` : `<div class="fx-vis">${VIS[f.ic]()}</div>`) +
    (f.pts ? `<ol class="fx-pts">${f.pts.map(p => `<li>${p}</li>`).join("")}</ol>` : "") +
    (f.go ? `<a class="fx-go" href="${f.go[0]}">${f.go[1]} <span aria-hidden="true">→</span></a>` : "") + `</div>`;
}
fx.addEventListener("click", e => { const b = e.target.closest(".fx-item"); if (b) showFind(fxItems.indexOf(b)); });
fx.addEventListener("keydown", e => {
  if (!/Arrow(Up|Down)/.test(e.key) || !e.target.closest(".fx-item")) return;
  e.preventDefault();
  const cur = fxItems.findIndex(b => b.getAttribute("aria-expanded") === "true");
  const n = (cur + (e.key === "ArrowDown" ? 1 : fxItems.length - 1)) % fxItems.length;
  showFind(n); fxItems[n].focus();
});
showFind(0);

const CAT = {
  ap: [["SMA-Std", "Single-Model Adaptation", "#e0a03c", "Adapt one pretrained model; validation is representative of the test distribution"],
       ["SMA-Shift", "Hidden Distribution Shift", "#e46a45", "Adapt one pretrained model under a test-time distribution shift absent from validation"],
       ["CMD", "Custom Model Design", "#b5638a", "Design task-specific input representations, targets, architectures and decoding"],
       ["MMP-Free", "Training-Free Pipelines", "#6a994e", "Decompose the task into stages served by frozen specialist models"],
       ["MMP-Train", "Trained Pipelines", "#3d7ea6", "Decompose the task into stages and train one or more of them"]],
  cv: [["G4", "Detection & Localization", "#4e79c7", "Detection and localization of objects, defects and lesions"],
       ["G8", "Video Tracking & Temporal", "#3bafa2", "Multi-object tracking and temporal localization of actions and events"],
       ["G5", "Counting & Occupancy", "#d9a02a", "Object counting and occupancy estimation in dense scenes"],
       ["G6", "Segmentation & Restoration", "#d9709e", "Pixel-level segmentation, boundary delineation and image restoration"],
       ["G1", "Fine-Grained Classification", "#8e6cc9", "Classification among visually similar, often long-tailed categories"],
       ["G2", "Retrieval & Re-ID", "#e0735a", "Instance-level retrieval and re-identification against reference galleries"],
       ["G3", "OCR & Visual Reasoning", "#5b6f8c", "Text recognition, visual question answering and outcome verification"],
       ["G7", "Change Detection", "#6fa84f", "Change detection and damage assessment across multi-temporal images"]],
  dom: [["IND", "Industry & Logistics", "#5e7fa8", "Manufacturing inspection, robotics and logistics"],
        ["ECOAG", "Ecology & Agriculture", "#6a994e", "Biodiversity monitoring, livestock and precision agriculture"],
        ["COMM", "Commerce & Everyday", "#d9952f", "Retail, e-commerce, sports and consumer imagery"],
        ["HEALTH", "Healthcare & Medicine", "#c9506a", "Dermatology, radiology, pathology, surgery and medication safety"],
        ["EARTH", "Earth Observation", "#2a9d8f", "Satellite and aerial remote sensing of land and infrastructure"],
        ["MOB", "Urban Mobility", "#8e6cc9", "Traffic monitoring, road maintenance and parking"]],
  vin: [["VI_RGB", "RGB Stills", "#8f99a6", "Single RGB images"],
        ["VI_VID", "Video Streams", "#5b8de0", "Video sequences that require temporal reasoning"],
        ["VI_MULTI", "Multi-Image Sets", "#e8964f", "Multiple images per prediction: views, sequences, reference galleries or depth"],
        ["VI_SCI", "Medical & Specialist", "#b86fb3", "X-ray, microscopy, whole-slide, infrared and underwater imaging"],
        ["VI_AER", "Aerial & Drone", "#c9a233", "High-resolution aerial and drone imagery"],
        ["VI_SAT", "Multi-Temporal Satellite", "#4fa56b", "Satellite image time series and pre-/post-event pairs"]],
};
const byId = Object.fromEntries(T.map(t => [t.id, t]));
const tip = $("#tip");

const nb = s => esc(s).replace(/-/g, "\u2011");

const SMALL = new Set(["a", "an", "the", "and", "or", "nor", "but", "of", "in", "on", "at", "to", "by", "for", "per", "vs.", "via", "as", "from", "with"]);
const titleCase = s => s.split(" ").map((w, i, a) => i && i < a.length - 1 && SMALL.has(w) ? w
  : w.split("-").map((p, j) => j && SMALL.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join("-")).join(" ");

const GAL_SHORT = { t30: "Aerial damage mapping", n05: "Power-line inspection", t09: "Pothole detection-tracking",
  t29: "Small species recognition", e22: "Camera-trap classification", e24: "Sports tracking & events", e16: "Lymph-node metastasis",
  e07: "X-ray casting defects", e21: "Surgical workflow", n04: "Robotic pick damage" };
function renderGal(el, key, dark) {
  el.innerHTML = CAT[key].map(([id, name, col, desc]) => {
    const ts = T.filter(t => t[key] === id);
    return `<div class="gc first" style="--c:${col}"><div class="gt"><b>${nb(titleCase(name))}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</div></div>` +
      ts.map(t => `<div class="gc" style="--c:${col}"><button class="tile" type="button" data-id="${esc(t.id)}"><span class="tm"><img src="assets/tiles/${esc(t.id)}.jpg" alt="" width="360" height="240"></span><span class="tlab">${nb(GAL_SHORT[t.id] || t.name)}</span></button></div>`).join("");
  }).join("");
}
const GALS = [[$("#gal"), "group-seg", true]];
GALS.forEach(([el, segId, dark]) => { const k = seg(segId, k2 => renderGal(el, k2, dark)); renderGal(el, k, dark); });

function showTip(html, r) {
  tip.innerHTML = html;
  tip.classList.add("show");
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const x = Math.max(10, Math.min(innerWidth - tw - 10, r.left + r.width / 2 - tw / 2));
  let y = r.top - th - 10;
  if (y < 72) y = Math.min(innerHeight - th - 10, r.bottom + 10);
  tip.style.left = x + "px";
  tip.style.top = y + "px";
}
const hideTip = () => tip.classList.remove("show");
addEventListener("scroll", hideTip, { passive: true });
function taskTip(t) {
  const ia = bi(t.sA), ie = bi(t.sE);
  return `<h4>${esc(titleCase(t.name))}</h4><p>${esc(t.one)}</p>
    <div class="row"><span>Metric</span><b>${esc(t.metric)}${t.lb ? " ↓" : ""}</b></div>
    <div class="row"><span>Human Expert</span><b>${fmt(t.ref)}</b></div>
    <div class="row"><span>Coding Agent Alone</span><b>${fmt(t.base)}</b></div>
    <div class="row"><span style="color:var(--agent)">Best Independent CV Agent</span><b>${MS[ia]} ${fmt(t.A[ia])}</b></div>
    <div class="row"><span style="color:var(--expert)">Best CV Expert</span><b>${MS[ie]} ${fmt(t.E[ie])}</b></div>
    <div class="tags">${t.chal.map(c => `<span>${esc(titleCase(c))}</span>`).join("")}</div>`;
}
const tileTip = e => { const b = e.target.closest(".tile"); if (b) showTip(taskTip(byId[b.dataset.id]), b.getBoundingClientRect()); };
GALS.forEach(([el]) => {
  el.addEventListener("pointerover", tileTip);
  el.addEventListener("focusin", tileTip);
  el.addEventListener("pointerleave", hideTip);
  el.addEventListener("focusout", hideTip);
});

const N = T.length;
const colOf = k => Object.fromEntries(CAT[k].map(c => [c[0], c[2]]));

const ringG = (p, size, w, label, fs) => {
  const r = (size - w) / 2, cx = size / 2, C = 2 * Math.PI * r;
  return `<circle class="tr" cx="${cx}" cy="${cx}" r="${r}" stroke-width="${w}"/>` +
    `<circle class="ar" cx="${cx}" cy="${cx}" r="${r}" stroke-width="${w}" stroke-dasharray="${(p * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cx})"/>` +
    `<text x="${cx}" y="${cx}" dy=".35em" text-anchor="middle" font-size="${fs}">${label}</text>`;
};
{
  const cc = colOf("cv"), SH = { G4: "Detection", G8: "Tracking & Temporal", G5: "Counting", G6: "Segmentation", G1: "Fine-Grained", G2: "Retrieval & Re-ID", G3: "OCR & VQA", G7: "Change Detection" };
  const rows = [...D.cov.cv].sort((a, b) => b.n - a.n);
  $("#cv4-bar").innerHTML = rows.map(r => `<i style="flex:${r.n};background:${cc[r.id]}" title="${esc(SH[r.id])}: ${r.n} problems"></i>`).join("");
  $("#cv4-tasks").innerHTML = rows.map(r => `<li style="--c:${cc[r.id]}"><i></i>${esc(SH[r.id])}</li>`).join("");
}
{
  const cc = colOf("vin"), SH = { VI_RGB: "RGB Stills", VI_VID: "Video", VI_MULTI: "Multi-Image Sets", VI_SCI: "Medical & Specialist", VI_AER: "Aerial & Drone", VI_SAT: "Satellite Time Series" };
  const order = ["VI_RGB", "VI_SAT", "VI_VID", "VI_SCI", "VI_MULTI", "VI_AER"].map(id => D.cov.vin.find(v => v.id === id));
  $("#cv4-vbar").innerHTML = order.map(v => `<i style="flex:${v.n};background:${cc[v.id]}" title="${esc(SH[v.id])}: ${v.n} problems"></i>`).join("");
  $("#cv4-vin").innerHTML = order.map(v => `<li style="--c:${cc[v.id]}"><i></i>${esc(SH[v.id])}</li>`).join("");
}
{
  const ICON = { IND: "i-factory", ECOAG: "i-leaf", COMM: "i-bag", HEALTH: "i-health", EARTH: "i-globe", MOB: "i-car" };
  $("#cv4-dom").innerHTML = CAT.dom.map(([id, name, col]) => `<li style="--c:${col}"><span class="db"><svg><use href="#${ICON[id]}"/></svg></span><span>${nb(name)}</span></li>`).join("");
}
{
  const CH = { PERC: ["Perception", "#4f7cc9"], DATA: ["Supervision", "#d9952f"], SHIFT_C: ["Distribution Shift", "#4aa07c"] };
  $("#cv4-ch").innerHTML = D.cov.chal.map(g => `<div style="--c:${CH[g.id][1]}"><svg viewBox="0 0 64 64" role="img" aria-label="${CH[g.id][0]}: ${Math.round(g.n / N * 100)}% of problems">${ringG(g.n / N, 64, 8, `${Math.round(g.n / N * 100)}%`, 15)}</svg><span>${CH[g.id][0]}</span></div>`).join("");

  const SHORT = { "Fine-grained similarity": "Fine-Grained Classes", "Small, low-contrast objects": "Small Objects", "Label scarcity": "Label Scarcity",
    "Long-tailed classes": "Long-Tailed Classes", "Unseen sites and cameras": "Unseen Sites", "Validation-test mismatch": "Val–Test Mismatch" };
  $("#cv4-chips").innerHTML = D.cov.chal.flatMap(g => [...g.fine].sort((a, b) => b.n - a.n).slice(0, 2).map(f => `<li style="--c:${CH[g.id][1]}" title="${esc(titleCase(f.name))}"><i></i>${esc(SHORT[f.name] || titleCase(f.name))}</li>`)).join("");
}

svgDraw($("#slope"), svg => {
  const W = svg.clientWidth, H = svg.clientHeight || 236, narrow = W < 560;
  const LW = narrow ? 76 : 130, DW = narrow ? 52 : 70, x0 = LW + 26, x1 = W - DW - 16, v0 = 62.5, v1 = 74.5;
  const X = v => x0 + (v - v0) / (v1 - v0) * (x1 - x0);
  const order = [0, 1, 2, 3], y = k => 58 + k * 42;
  let s = `<defs>${[0, 1, 2, 3].map(i => `<marker id="ah${i}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="${ML(i)}"/></marker>`).join("")}</defs>`;
  order.forEach((i, k) => { s += `<rect x="${x0 - 12}" y="${y(k) - 15}" width="${x1 - x0 + 24}" height="30" rx="15" fill="var(--sunk)" opacity=".55"/>`; });
  for (let v = 64; v <= 74; v += 2) s += `<line x1="${X(v)}" x2="${X(v)}" y1="34" y2="${y(3) + 20}" stroke="var(--line)"/><text x="${X(v)}" y="${H - 3}" text-anchor="middle" class="tick">${v}</text>`;
  s += `<circle cx="${x0}" cy="14" r="5.5" fill="var(--agent-f)" stroke="var(--agent)" stroke-width="2"/><text x="${x0 + 10}" y="18.5" class="lbl" style="fill:var(--agent)">${narrow ? "CV Agent" : "Independent CV Agent"}</text>`;
  const xe = x0 + (narrow ? 86 : 178);
  s += `<circle cx="${xe}" cy="14" r="5.5" fill="var(--expert-f)" stroke="var(--expert)" stroke-width="2"/><text x="${xe + 10}" y="18.5" class="lbl" style="fill:var(--expert)">CV Expert</text>`;
  s += `<line x1="${X(mRef)}" x2="${X(mRef)}" y1="30" y2="${y(3) + 20}" stroke="var(--human)" stroke-width="1.8" stroke-dasharray="6 5"/>` +
       `<text x="${X(mRef) + 6}" y="${y(3) + 34}" class="lbl" style="fill:var(--human);font-size:12px">Human expert ${mRef.toFixed(1)}</text>`;
  if (!narrow) s += `<text x="${W - DW / 2 - 8}" y="18.5" text-anchor="middle" class="tick">Change</text>`;
  order.forEach((i, k) => {
    const a = mA[i], e = mE[i], d = e - a, yy = y(k), xa = X(a), xb = X(e), same = Math.abs(d) < 0.05;
    s += `<g><title>${MF[i]}: ${a.toFixed(1)} → ${e.toFixed(1)}</title>`;
    s += `<image href="assets/logos/${LOGO[i]}.png" x="${narrow ? 2 : 8}" y="${yy - 11}" width="22" height="22"/><text x="${narrow ? 30 : 40}" y="${yy + 5.5}" class="mname2" style="fill:${MT(i)}">${MS[i]}</text>`;
    if (!same) s += `<line x1="${xa}" y1="${yy}" x2="${xb + (d > 0 ? -9 : 9)}" y2="${yy}" stroke="${ML(i)}" stroke-width="3" stroke-linecap="round" marker-end="url(#ah${i})"/>`;
    s += `<circle cx="${xa}" cy="${yy}" r="7" fill="var(--agent-f)" stroke="var(--agent)" stroke-width="2"/>`;
    s += same ? `<path d="M${xb} ${yy - 7}a7 7 0 0 1 0 14z" fill="var(--expert-f)" stroke="var(--expert)" stroke-width="2"/>`
              : `<circle cx="${xb}" cy="${yy}" r="7" fill="var(--expert-f)" stroke="var(--expert)" stroke-width="2"/>`;
    if (!narrow) {
      if (same) s += `<text x="${xb + 13}" y="${yy + 5}" class="mval">${e.toFixed(1)}</text>`;
      else {
        const up = d > 0;
        s += `<text x="${xa + (up ? -13 : 13)}" y="${yy + 5}" text-anchor="${up ? "end" : "start"}" class="mval" style="fill:var(--agent)">${a.toFixed(1)}</text>`;
        s += `<text x="${xb + (up ? 13 : -13)}" y="${yy + 5}" text-anchor="${up ? "start" : "end"}" class="mval" style="fill:var(--expert)">${e.toFixed(1)}</text>`;
      }
    }
    const col = same ? "var(--muted)" : d > 0 ? "var(--good)" : "var(--bad)", sym = same ? "" : d > 0 ? " ▲" : " ▼";
    s += `<rect x="${W - DW - 4}" y="${yy - 13}" width="${DW}" height="26" rx="13" fill="${col}" fill-opacity=".14"/>` +
         `<text x="${W - DW / 2 - 4}" y="${yy + 5}" text-anchor="middle" class="mval" style="fill:${col}">${d > 0.05 ? "+" : ""}${same ? "0.0" : d.toFixed(1)}${sym}</text></g>`;
  });
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = s;
});
{
  const lo = Math.min(...mE), hi = Math.max(...mE);
  $("#gap").innerHTML = `<div class="gch" style="--c:var(--coder)"><b>${mBase.toFixed(1)}</b><span>Coding Agent Alone</span></div>
    <div class="garr"><span>+${(lo - mBase).toFixed(0)} to +${(hi - mBase).toFixed(0)} points</span></div>
    <div class="gch" style="--c:var(--expert)"><b>${lo.toFixed(1)}–${hi.toFixed(1)}</b><span>Frontier Models as CV Expert</span></div>
    <div class="gch" style="--c:var(--human)"><b>${mRef.toFixed(1)}</b><span>Human Expert</span></div>`;
}

const T1 = window.T1, T1ord = Object.fromEntries(T1.order.map((id, k) => [id, k]));
const hx = h => h ? `#${h}` : "transparent";
const hxs = h => h ? `color-mix(in srgb, #${h} 88%, var(--card))` : "transparent";
$("#t1-scale").style.background = `linear-gradient(90deg, ${T1.scale.map(hx).join(", ")})`;
const tabs = $("#tabs");
tabs.innerHTML = CAT.ap.map(([id, name], i) => `<button type="button" role="tab" data-ap="${id}" aria-selected="${i === 0}">${esc(name)} <i>${T.filter(t => t.ap === id).length}</i></button>`).join("");
function renderTable(ap) {
  const c = CAT.ap.find(x => x[0] === ap);
  $("#tab-desc").textContent = `${c[3]} (${ap}).`;
  const cols = `<colgroup><col><col style="width:84px"><col style="width:74px"><col style="width:92px"><col style="width:12px">${'<col style="width:68px">'.repeat(4)}<col style="width:12px">${'<col style="width:68px">'.repeat(4)}</colgroup>`;
  const hdr = MS.map((m, i) => `<th class="mh" style="--c:${MT(i)}"><img src="assets/logos/${LOGO[i]}.png" alt=""><span>${m}</span></th>`).join("");
  let h = cols + `<thead><tr><th></th><th></th><th></th><th></th><th class="sep"></th><th colspan="4" class="grp-a"><span>Independent CV Agent</span></th><th class="sep"></th><th colspan="4" class="grp-e"><span>CV Expert</span></th></tr>
    <tr><th>Problem</th><th style="text-align:left">Metric</th><th>Human</th><th>Coding Agent</th><th class="sep"></th>${hdr}<th class="sep"></th>${hdr}</tr></thead><tbody>`;
  for (const t of T.filter(x => x.ap === ap).sort((p, q) => T1ord[p.id] - T1ord[q.id])) {
    const k = T1.cells[t.id];
    const cells = (raw, sc) => { const b = bi(t[sc]); return t[raw].map((v, i) => `<td class="hv${i === b ? " best" : ""}" style="background:${hxs(k[raw][i])}">${fmt(v)}</td>`).join(""); };
    h += `<tr><td>${esc(t.name)}</td><td class="m">${esc(t.metric)}${t.lb ? " ↓" : ""}</td><td class="hv" style="background:${hxs(k.ref)}">${fmt(t.ref)}</td><td class="hv" style="background:${hxs(k.base)}">${fmt(t.base)}</td><td class="sep"></td>${cells("A", "sA")}<td class="sep"></td>${cells("E", "sE")}</tr>`;
  }
  $("#restable").innerHTML = h + "</tbody>";
}
tabs.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  tabs.querySelectorAll("button").forEach(x => x.setAttribute("aria-selected", String(x === b)));
  renderTable(b.dataset.ap);
});
renderTable("SMA-Std");

$("#copy").addEventListener("click", async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($("#bibtex").textContent); b.textContent = "Copied"; }
  catch { b.textContent = "Select and copy"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1800);
});

if ($("#quad")) {
  const CAPS = { diag: [59, 76, 84, 57], rigor: [71, 78, 84, 50], code: [83, 85, 51, 88], pace: [96, 99, 67, 95] };
  const sci = [0, 1, 2, 3].map(i => (CAPS.diag[i] + CAPS.rigor[i]) / 2), eng = [0, 1, 2, 3].map(i => (CAPS.code[i] + CAPS.pace[i]) / 2);
  const HL = [["Solid Engineer", "Mid-level diagnosis and rigor"], ["Most Balanced", "Best Independent CV Agent"],
              ["Strongest\nCV Scientist", "Weakest coding and pacing"], ["Strongest Coder", "Weakest diagnosis and rigor"]];
  const STAR = [false, true, true, false];
  svgDraw($("#quad"), svg => {
    const W = svg.clientWidth, H = Math.max(260, Math.round(svg.clientHeight)), l = 44, r = 14, t = 6, b = 40, x0 = 50, x1 = 100, y0 = 40, y1 = 100;
    const X = v => l + (v - x0) / (x1 - x0) * (W - l - r), Y = v => t + (y1 - v) / (y1 - y0) * (H - t - b);
    let s = `<rect class="q-s" x="${l}" y="${t}" width="${X(75) - l}" height="${Y(70) - t}"/><rect class="q-b" x="${X(75)}" y="${t}" width="${X(100) - X(75)}" height="${Y(70) - t}"/><rect class="q-e" x="${X(75)}" y="${Y(70)}" width="${X(100) - X(75)}" height="${H - b - Y(70)}"/>`;
    for (let v = 50; v <= 100; v += 10) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${H - b}" stroke="var(--line)"/><text x="${X(v)}" y="${H - b + 17}" text-anchor="middle" style="font-size:12px;fill:var(--muted)">${v}</text>`;
    for (let v = 50; v <= 90; v += 10) s += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end" style="font-size:12px;fill:var(--muted)">${v}</text>`;
    s += `<line x1="${X(75)}" x2="${X(75)}" y1="${t}" y2="${H - b}" stroke="var(--line-2)" stroke-dasharray="4 4"/><line x1="${l}" x2="${W - r}" y1="${Y(70)}" y2="${Y(70)}" stroke="var(--line-2)" stroke-dasharray="4 4"/>`;
    s += `<text class="qlab ql-s" data-p="qp-s" x="${l + 16}" y="${t + 24}">Strong Scientist</text><text class="qlab ql-b" data-p="qp-b" x="${W - r - 16}" y="${t + 24}" text-anchor="end">Balanced</text><text class="qlab ql-e" data-p="qp-e" x="${W - r - 16}" y="${H - b - 14}" text-anchor="end">Strong Engineer</text>`;
    s += `<text x="${(l + W - r) / 2}" y="${H - 4}" text-anchor="middle" style="font-weight:700">Systems Engineer →</text><text transform="translate(12 ${(t + H - b) / 2}) rotate(-90)" text-anchor="middle" style="font-weight:700">CV Scientist →</text>`;
    for (let i = 0; i < 4; i++) {
      const cx = X(eng[i]), cy = Y(sci[i]), left = eng[i] > 80, tx = left ? cx - 27 : cx + 27, an = left ? "end" : "start";
      if (STAR[i]) s += `<circle cx="${cx}" cy="${cy}" r="27" fill="${ML(i)}" opacity=".16"/><circle cx="${cx}" cy="${cy}" r="22" fill="none" stroke="${ML(i)}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
      s += `<g><title>${MF[i]}: diagnosis ${CAPS.diag[i]}, rigor ${CAPS.rigor[i]}, coding ${CAPS.code[i]}, pacing ${CAPS.pace[i]}</title><circle cx="${cx}" cy="${cy}" r="17" fill="var(--card)" stroke="${ML(i)}" stroke-width="2.5"/><image href="assets/logos/${LOGO[i]}.png" x="${cx - 10}" y="${cy - 10}" width="20" height="20"/></g>`;
      s += `<text x="${tx}" y="${cy - 9}" text-anchor="${an}" class="lbl" style="fill:${MT(i)};font-size:13.5px">${MS[i]}</text>`;
      s += `${W >= 380 ? `<text x="${tx}" y="${cy + 7}" text-anchor="${an}" class="hl-t">${HL[i][0].split("\n").map((w, k) => `<tspan x="${tx}" dy="${k ? 15 : 0}">${w}</tspan>`).join("")}</text>` : ""}`;
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    svg.querySelectorAll(".qlab").forEach(tx => {
      const bb = tx.getBBox(), rc = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      Object.entries({ x: bb.x - 10, y: bb.y - 4, width: bb.width + 20, height: bb.height + 8, rx: (bb.height + 8) / 2, class: tx.dataset.p }).forEach(([k, v]) => rc.setAttribute(k, v));
      tx.before(rc);
    });
  });
}

if ($("#p5a")) {
  const ORD = [2, 0, 1, 3];
  const G = [["P1", "Problem diagnosis", "CV Scientist", "s", [59, 76, 84, 57], [82, 65, 95, 76], 1],
             ["P2", "Experimental rigor", "CV Scientist", "s", [71, 78, 84, 50], [91, 66, 94, 72], 1],
             ["P4", "Pacing ○ (Agent) and engagement ◆ (Expert)", "Systems Engineer", "e", [96, 99, 67, 95], [86, 83, 90, 88], 0]];
  svgDraw($("#p5a"), svg => {
    const W = svg.clientWidth, l = 74, r = 34, t = 4, gh = 22, rh = 19, gap = 10, ax = 26;
    const H = t + G.length * (gh + 4 * rh) + (G.length - 1) * gap + ax;
    const X = v => l + (v - 50) / 50 * (W - l - r);
    let s = "";
    for (let v = 50; v <= 100; v += 10) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${H - ax + 4}" stroke="var(--line)"/><text class="tk" x="${X(v)}" y="${H - 6}" text-anchor="middle">${v}</text>`;
    let y = t;
    G.forEach(([p, name, grp, cls, a, e, arrow]) => {
      const nm = W < 560 && p === "P4" ? "Pacing \u25cb and engagement \u25c6" : name;
      s += `<text class="gh ${cls}" x="0" y="${y + 15}">${p}&#8194;${nm}</text>` + (W >= 560 ? `<text class="gt" x="${W - r + 30}" y="${y + 15}" text-anchor="end">${grp}</text>` : "");
      y += gh;
      ORD.forEach(i => {
        const cy = y + rh / 2, xa = X(a[i]), xe = X(e[i]), dir = Math.sign(xe - xa);
        s += `<image href="assets/logos/${LOGO[i]}.png" x="2" y="${cy - 7}" width="14" height="14"/><text class="mn" x="21" y="${cy + 4.5}" style="fill:${MT(i)}">${MS[i]}</text>`;
        if (arrow) {
          s += `<line x1="${xa}" y1="${cy}" x2="${xe - dir * 7}" y2="${cy}" stroke="${ML(i)}" stroke-width="2.4" stroke-linecap="round"/>`;
          s += `<path d="M${xe} ${cy} l${-dir * 8} -4.6 v9.2 Z" fill="${ML(i)}"/>`;
          s += `<circle cx="${xa}" cy="${cy}" r="4.6" fill="var(--card)" stroke="${ML(i)}" stroke-width="2"/>`;
          s += `<text class="vl" x="${xe + dir * 6}" y="${cy + 4}" text-anchor="${dir > 0 ? "start" : "end"}" style="fill:${MT(i)}">${e[i]}</text>`;
        } else {
          s += `<line x1="${xa}" y1="${cy}" x2="${xe}" y2="${cy}" stroke="${ML(i)}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".7"/>`;
          s += `<circle cx="${xa}" cy="${cy}" r="4.6" fill="var(--card)" stroke="${ML(i)}" stroke-width="2"/>`;
          s += `<path d="M${xe} ${cy - 5.5} l5.5 5.5 -5.5 5.5 -5.5 -5.5 Z" fill="${ML(i)}"/>`;
          const lo = Math.min(xa, xe), hi = Math.max(xa, xe);
          s += `<text class="vl" x="${lo - 9}" y="${cy + 4}" text-anchor="end" style="fill:${MT(i)}">${Math.min(a[i], e[i])}</text><text class="vl" x="${hi + 9}" y="${cy + 4}" style="fill:${MT(i)}">${Math.max(a[i], e[i])}</text>`;
        }
        y += rh;
      });
      y += gap;
    });
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
    svg.innerHTML = s;
  });
}
}
