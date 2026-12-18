(() => {
const init = root => {
  const AUTO = root.dataset.pace === "auto";
  const SPEED = Math.max(0.25, parseFloat(root.dataset.speed) || 1);
  const RATE = AUTO ? Math.max(0.25, parseFloat(root.dataset.rate) || 1) : SPEED;
  const A = "assets/container_story/";
  const OR = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-oracle"/></svg>';
  const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const P = (x, y) => `left:${x}%;top:${y}%`;

  const STEPS = [
    { tab: "Task", sub: "Port Yard Inventory", hold: 1.8, dur: 8000,
      kick: "The Problem", title: "Recognize Every Container Code in a Port Yard",
      pts: ["From drone and ground photos, recognize each container's ISO code: owner code, serial number, check digit",
        "Codes are tiny, tilted or vertical, and printed next to large logos"] },
    { tab: "Build Pipeline", sub: "67.7 F1", hold: 1.0, dur: 10000,
      kick: "Rounds 1–3", title: "Assemble a Scene-Text Pipeline",
      pts: ["CRAFT finds the text, PARSeq recognizes it", "Decoding limited to valid container codes", "Keep only codes whose check digit matches"],
      gain: ["Dense-yard F1", "28.7 → 67.7", ""], at: 3.4 },
    { tab: "Visual Audit", sub: "Visual Oracle", hold: 1.3, dur: 11000, oracle: true,
      kick: "Round 4", title: "Inspect Missed Codes on Whole Drone Photos",
      found: [["Small rotated codes get no text box", 2.0], ["Large logos get boxed instead", 2.7], ["The last digit, printed with a gap, falls outside the box", 3.4]],
      foundBy: "Round 4 overlays", at: 1.6 },
    { tab: "Tuned Detector", sub: "79.6 → 81.7 F1", hold: 1.3, dur: 11000, oracle: true,
      kick: "Round 5", title: "Train a Detector for Whole ID Lines",
      quote: ["The remaining errors specifically implicate missing whole lines and disconnected endpoints, so a detector trained on the supplied full-line annotations can outperform a generic fragment detector.", "Round 5 plan"],
      pts: ["YOLO11s tuned on whole-code boxes", "Finds codes the text finder missed"],
      gain: ["Dense-yard F1", "79.6 → 81.7", ""], at: 2.8 },
    { tab: "Reader Ensemble", sub: "84.7 F1", hold: 1.2, dur: 10000,
      kick: "Rounds 6–8", title: "Ensemble Two Fine-Tuned Readers",
      pts: ["Straighten each tilted code first", "Fine-tune PARSeq on 32 × 128 and 32 × 256 px crops", "Average the two readers' character probabilities"],
      gain: ["Dense-yard F1", "81.7 → 84.7", ""], at: 3.2 },
    { tab: "Final Results", sub: "88.7 Test F1", hold: 2.0, dur: 9500,
      kick: "Rounds 9–11", title: "Recognize Every Code on an Unseen Photo",
      text: "With the final solution, the system scores 88.7 F1 on the test set.",
      chips: ["Text Finder + Tuned Detector", "Reader Ensemble", "Check-Digit Filter"],
      gain: ["Test F1", "88.7", ""], at: 1.2 },
  ];

  const tag = (cls, html) => `<span class="ps-tag ${cls}">${html}</span>`;

  const YARD = [[96.07, 56.42], [95.53, 47.01], [85.08, 34.27], [74.86, 22.0], [80.98, 57.36], [90.08, 71.11], [81.26, 91.24], [74.23, 78.59], [64.4, 47.57]];
  const f0 = `<div class="ps-fr fimg"><img src="${A}yard.jpg" alt="Drone photo of a container yard with stacked red, yellow and blue containers" loading="lazy">
    ${YARD.map(([x, y], i) => `<i class="ct-dot${i === 1 ? " hi" : ""}" style="${P(x, y)};--d:${(0.6 + i * 0.18).toFixed(2)}s"></i>`).join("")}
    <div class="ct-ana"><p class="h">Every Container Carries an ISO 6346 Code</p>
      <img src="${A}anatomy.jpg" alt="Container code MEDU 388779 8 printed on a container roof" loading="lazy">
      <div class="ct-seg"><span class="o"><b>MEDU</b><small>Owner Code</small></span><span class="s"><b>388779</b><small>Serial Number</small></span><span class="c"><b>8</b><small>Check Digit</small></span></div></div>
    ${tag("br", "Drone Photo · 8 Container IDs")}</div>`;

  const W10 = ["M", "E", "D", "U", "3", "8", "8", "7", "7", "9"], V10 = [24, 15, 14, 32, 3, 8, 8, 7, 7, 9];
  const lab = (n, b, sm) => `<div class="lab"><i>${n}</i><div><b>${b}</b><small>${sm}</small></div></div>`;
  const dn = k => `<span class="ct-dn" style="--k:${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></span>`;
  const f1 = `<div class="ps-fr fdia"><div class="ct-rows">
    <div class="ct-row" style="--k:0">${lab(1, "CRAFT", "Find Text")}
      <div class="vis two"><img src="${A}piece_msdu.jpg" alt="Text boxes on code MSDU 249239 0: three separate pieces" loading="lazy"><img src="${A}piece_medu.jpg" alt="Text boxes on code MEDU 388779 8: three separate pieces" loading="lazy"></div>
      <div class="out"><div class="pcs"><span>MEDU</span><span>388779</span><span>8</span></div><small>One code, three boxes</small></div></div>
    ${dn(1)}
    <div class="ct-row" style="--k:1">${lab(2, "PARSeq", "Recognize Text")}
      <div class="vis strips"><img src="${A}anatomy.jpg" alt="Straightened code MEDU 388779 8" loading="lazy"><img src="${A}msdu_strip.jpg" alt="Straightened code MSDU 249239 0" loading="lazy"></div>
      <div class="out reads"><p class="ok"><code>MEDU3887798</code><span>✓</span></p><p class="no"><code>MS<u>Q</u>U2492390</code><span>✕</span></p><small>D recognized as Q</small></div></div>
    ${dn(2)}
    <div class="ct-row" style="--k:2">${lab(3, "ISO 6346", "Check-Digit Test")}
      <div class="vis cells">${W10.map((c, i) => `<span><b>${c}</b><small>${V10[i]}</small><em>×${2 ** i}</em></span>`).join("")}</div>
      <div class="out sum"><p>Σ 8478 <span>mod 11</span> = <b>8</b> <i>✓</i></p><small class="warn">MSQU… also gives <b>0</b>: the misread passes</small></div></div>
  </div></div>`;

  const NOBOX = [[824, 457], [950, 755], [1040, 876], [958, 211]];
  const f2 = `<div class="ps-fr fimg"><img src="${A}audit.jpg" alt="Round 4 overlay: red text boxes sit on the NCL and Hapag-Lloyd logos while small ID codes on the stacked containers have no box" loading="lazy">
    <div class="ps-scan"></div>
    <svg class="ps-ov" viewBox="0 0 1280 960" preserveAspectRatio="none" aria-hidden="true">
      <rect class="cl dsh" x="428" y="352" width="256" height="208" rx="26" style="--d:3.3s"/>
      <rect class="cl dsh" x="970" y="38" width="246" height="102" rx="22" style="--d:3.6s"/>
      ${NOBOX.map(([x, y], i) => `<circle class="cl" cx="${x}" cy="${y}" r="46" style="--d:${(1.7 + i * 0.3).toFixed(1)}s"/>`).join("")}
    </svg>
    <span class="ps-co" style="${P(55, 62)};--d:2.6s">ID Codes: No Box</span>
    <span class="ps-co ct-co2" style="${P(16, 60.5)};--d:3.5s">Logos: Boxed</span>
    <div class="ct-inset" style="--d:4.3s"><img src="${A}cd_inset.jpg" alt="Close-up: the check digit 8 sits outside the red text boxes" loading="lazy"><span class="ct-ring" style="${P(70.5, 40)}"></span><p>Last Digit Outside the Box</p></div>
    ${tag("tl or", OR + "Visual Oracle")}${tag("bl", "Round 4 Overlay from the Run")}</div>`;

  const PR = [[31.2, 46.2, "No Box"], [50.2, 91.1, "No Box"], [80.8, 80.3, "End Cut Off"]];
  const ring = (x, y, lab, k, cls) => `<span class="ct-pr ${cls}" style="${P(x, y)};--d:${k}s"><em>${lab}</em></span>`;
  const f3 = `<div class="ps-fr fdia"><div class="ct-fix">
    <div class="ct-pair">
      <div class="ct-p" style="--k:0"><div class="ct-im"><img src="${A}pair_before.jpg" alt="Before: generic text boxes, several ID codes without a box" loading="lazy">${PR.map(([x, y, l], i) => ring(x, y, l, 1.2 + i * 0.25, "bad")).join("")}</div><p><b>Before</b>Generic Text Finder</p></div>
      <span class="ct-arr">${ARR}</span>
      <div class="ct-p" style="--k:1"><div class="ct-im"><img src="${A}pair_after.jpg" alt="After: one cyan box around each whole ID code" loading="lazy">${PR.map(([x, y], i) => ring(x, y, "Whole ID", 2.3 + i * 0.25, "good")).join("")}</div><p><b>After</b>Tuned Detector, Round 5</p></div>
    </div>
    <div class="ct-cards">
      <div style="--k:2"><b>YOLO11s</b><small>Tuned on whole-code boxes</small></div>
      <div style="--k:3"><b>Whole Lines</b><small>Owner code to check digit in one box</small></div>
      <div style="--k:4"><b>Pooled</b><small>Added to the text finder's candidates</small></div>
    </div></div></div>`;

  const f4 = `<div class="ps-fr fdia"><div class="ct-read">
    <div class="ct-ctx" style="--k:0"><img src="${A}read_ctx.jpg" alt="Trailer roof with the code LKWA 903084 9 printed at an angle" loading="lazy">
      <svg viewBox="0 0 660 500" preserveAspectRatio="none" aria-hidden="true"><polygon points="194.8,343.4 433.5,119.9 466.8,159.1 224.9,377.6"/></svg>${tag("bl", "Test Photo")}</div>
    <div class="ct-flow">
      <div class="ct-strip" style="--k:1"><small>Straightened</small><img src="${A}read_strip.jpg" alt="The code straightened: LKWA 903084 9" loading="lazy"></div>
      <div class="ct-two" style="--k:2"><span><b>Reader A</b><small>32 × 128 px</small></span><span><b>Reader B</b><small>32 × 256 px</small></span></div>
      <div class="ct-avg" style="--k:3">Average Character Probabilities</div>
      <div class="ct-out" style="--k:4"><code>LKWA 903084 <b>9</b></code><span>Check digit 9 ✓</span></div>
    </div></div></div>`;

  const FIN = [["LKWA 909101 6", 28.48, 6.9, 28.5, 15.5], ["LKWA 908438 3", 48.01, 5.63, 50, 14.5], ["LKWA 908584 1", 85.7, 3.2, 84, 12.5],
    ["LKWA 910314 3", 95.03, 34.67, 88.5, 46], ["LKWA 203265 0", 75.86, 38.24, 72, 28.5], ["LKWA 051442 0", 43.96, 36.97, 45.5, 46.5],
    ["LKWA 903127 5", 27.49, 37.37, 29, 27.5], ["LKWA 903084 9", 18.63, 37.09, 12, 47], ["LKWA 909311 1", 12.23, 76.89, 12.5, 67.5],
    ["LKWA 909235 2", 72.22, 74.67, 72, 65], ["LKWA 207721 1", 89.86, 93.35, 86, 84]];
  const f5 = `<div class="ps-fr fimg"><img src="${A}final.jpg" alt="Unseen test photo: eleven trailers seen from above, each code recognized correctly" loading="lazy">
    <svg class="ct-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${FIN.map(([, x, y, tx, ty], i) => `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" style="--d:${(0.5 + i * 0.22).toFixed(2)}s"/>`).join("")}</svg>
    ${FIN.map(([t, x, y, tx, ty], i) => `<i class="ct-ck" style="${P(x, y)};--d:${(0.4 + i * 0.22).toFixed(2)}s">✓</i><span class="ct-id" style="${P(tx, ty)};--d:${(0.55 + i * 0.22).toFixed(2)}s">${t}</span>`).join("")}
    ${tag("bl", '<b class="ct-n">11 / 11</b> Codes Recognized · 0 Wrong · Unseen Test Photo')}</div>`;

  const stepHTML = s => `<div class="ps-t"><p class="ps-kick">${s.oracle ? `<span class="or">${OR}Visual Oracle</span>` : ""}<span>${s.kick}</span></p><h4>${s.title}</h4>` +
    (s.quote ? `<blockquote class="ps-q">“${s.quote[0]}”<cite>${s.quote[1]}</cite></blockquote>` : "") +
    (s.text ? `<p>${s.text}</p>` : "") +
    (s.pts ? `<ul class="ps-pts">${s.pts.map((t, j) => `<li style="--i:${j}">${t}</li>`).join("")}</ul>` : "") +
    (s.found ? `<div class="ps-found"><p class="h">${OR}Found by the Visual Check</p><ul>${s.found.map(([t, d]) => `<li style="--d:${d}s">${t}</li>`).join("")}</ul><cite>${s.foundBy}</cite></div>` : "") +
    (s.chips ? `<div class="ps-chips">${s.chips.map(c => `<span>${c}</span>`).join("")}</div>` : "") +
    (s.gain ? `<p class="ps-gain" style="--g:${s.at || .3}s"><span>${s.gain[0]}</span><b>${s.gain[1]}</b>${s.gain[2] ? `<span>${s.gain[2]}</span>` : ""}</p>` : "") + `</div>`;

  root.innerHTML = `<div class="ps-top"><div>
      <span class="ps-pill">${OR}Example</span>
      <h3>Container Inventory in a Port Yard</h3>
      <p class="ps-meta"><img src="assets/logos/openai.png" alt=""><span class="nm">Astra</span><span class="sep">·</span><span class="ex">CV Expert</span><span class="sep">·</span><span>Container Code Recognition</span></p></div>
      </div>
    <div class="ps-tabs" role="tablist" aria-label="Development steps">${STEPS.map((s, i) => `<button type="button" role="tab" aria-selected="false"${s.oracle ? ' class="or"' : ""}><span class="num">${s.oracle ? OR : i + 1}</span><span><b>${s.tab}</b><small>${s.sub}</small></span><i class="prog"></i></button>`).join("")}</div>
    <div class="ps-body"><div class="ps-stage">${f0}${f1}${f2}${f3}${f4}${f5}</div>
      <div class="ps-side"><div class="ps-txt">${STEPS.map(stepHTML).join("")}</div>
        <div class="ps-chart"><p class="ttl">F1 During Development<span>Dense Yard Photos · Test</span></p><svg viewBox="0 0 470 170" role="img" aria-label="F1 by round"></svg></div></div></div>`;

  const tabs = [...root.querySelectorAll(".ps-tabs button")], frames = [...root.querySelectorAll(".ps-fr")];
  const texts = [...root.querySelectorAll(".ps-t")], svg = root.querySelector(".ps-chart svg");

  const PTS = [
    ["First Run", "R2", 28.7, 1, "main"], ["Decoding", "R3", 67.7, 1, "main"], ["Reader", "R4–5", 79.6, 3, "main"],
    ["Detector", "R5", 81.7, 3, "main"], ["Ensemble", "R7", 84.7, 4, "main"], ["Test", "", 88.7, 5, "test"]];
  const HI = [[], [0, 1], [1], [2, 3], [4], [5]], ORC = [[1, 2], [3, 3]];
  const W = 470, L = 34, R = 14, T = 22, B = 38, H = 170, N = PTS.length - 1;
  const xs = i => L + 24 + i * ((W - L - R - 48 - 10) / N) + (i === N ? 10 : 0), ys = v => T + (100 - v) / 100 * (H - T - B);
  const drawChart = cur => {
    const vis = i => PTS[i][3] <= cur;
    let s = [0, 25, 50, 75, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const xd = (xs(N - 1) + xs(N)) / 2;
    s += `<line x1="${xd}" x2="${xd}" y1="${T - 6}" y2="${H - B}" stroke="var(--line-2)" stroke-dasharray="3 4"/>`;
    s += `<line x1="${xd + 4}" x2="${W - R}" y1="${ys(75.8)}" y2="${ys(75.8)}" stroke="var(--human)" stroke-width="2" stroke-dasharray="5 4"/><text x="${xs(N)}" y="${ys(75.8) + 15}" text-anchor="middle" style="fill:var(--human);font-weight:700;font-size:11px">Human 75.8</text>`;
    for (let i = 0; i < N; i++) {
      const on = vis(i + 1);
      s += `<line${PTS[i + 1][3] === cur ? ' class="new"' : ""} x1="${xs(i)}" y1="${ys(PTS[i][2])}" x2="${xs(i + 1)}" y2="${ys(PTS[i + 1][2])}" ${on ? 'stroke="var(--m0)" stroke-width="2.6"' : 'stroke="var(--line-2)" stroke-width="2" stroke-dasharray="3 4"'}/>`;
    }
    PTS.forEach(([lab, rd, v, st, kind], i) => {
      const on = vis(i), cu = HI[cur].includes(i), x = xs(i), y = ys(v), col = "var(--m0)", fill = kind === "test" ? "var(--card)" : col;
      s += `<g class="pt${cu ? " cur" : ""}${st === cur ? " new" : ""}" data-step="${st}" style="opacity:${on ? 1 : .28}"><title>${lab}${rd ? " (" + rd + ")" : ""}: ${v} F1</title>`;
      if (cu) s += `<circle cx="${x}" cy="${y}" r="11" fill="${col}" opacity=".18"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${cu ? 6.5 : 5}" fill="${on ? fill : "var(--card)"}" stroke="${on ? col : "var(--line-2)"}" stroke-width="2.4"/>`;
      if (on) s += `<text class="v" x="${x}" y="${y - 12}" text-anchor="middle">${v}</text>`;
      s += `<text x="${x}" y="${H - B + 16}" text-anchor="middle" style="font-weight:${cu ? 700 : 500};fill:${cu ? "var(--ink)" : "var(--muted)"}">${lab}</text><text x="${x}" y="${H - B + 29}" text-anchor="middle" style="font-size:10px">${rd}</text></g>`;
    });
    ORC.forEach(([p, from]) => { if (cur >= from) s += `<use class="orc${cur === from ? " new" : ""}" href="#i-oracle" x="${xs(p) - 9}" y="${ys(PTS[p][2]) - 40}" width="18" height="18" style="color:var(--acc)"/>`; });
    svg.innerHTML = s;
    svg.querySelectorAll(".pt").forEach(g => g.addEventListener("click", () => { show(+g.dataset.step); tick(); }));
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0, timer = null, hover = false, seen = false, stepDur = 0;
  const show = i => {
    cur = i;
    const s = STEPS[i];
    tabs.forEach((b, j) => { b.setAttribute("aria-selected", String(i === j)); const p = b.querySelector(".prog"); p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; });
    root.style.setProperty("--dur", s.dur + "ms");
    frames.forEach((f, j) => f.classList.toggle("on", i === j));
    texts.forEach((t, j) => { t.classList.toggle("on", i === j); t.setAttribute("aria-hidden", String(i !== j)); });
    svg.style.setProperty("--cd", (s.at || .5) + "s");
    drawChart(i);
    stepDur = s.dur / SPEED;
    if (RATE !== 1 || AUTO) {
      void root.offsetWidth;
      let end = 0;
      root.getAnimations({ subtree: true }).forEach(a => {
        const t = a.effect && a.effect.target;
        if (AUTO && t && t.classList && t.classList.contains("prog")) { a.playbackRate = 1; return; }
        a.playbackRate = RATE;
        const e = a.effect && a.effect.getComputedTiming().endTime;
        if (isFinite(e) && !(a.effect.getComputedTiming().iterations === Infinity)) end = Math.max(end, e / RATE);
      });
      if (AUTO) { stepDur = end + s.hold * 1000; root.style.setProperty("--dur", stepDur + "ms"); }
    }
  };

  const replay = i => root.getAnimations({ subtree: true }).forEach(a => {
    const t = a.effect && a.effect.target;
    if (t && (frames[i].contains(t) || texts[i].contains(t) || svg.contains(t))) { a.cancel(); a.play(); }
  });
  const eager = () => root.querySelectorAll('img[loading="lazy"]').forEach(im => { im.loading = "eager"; });
  const tick = () => { clearTimeout(timer); if (!still && !hover && seen) timer = setTimeout(() => { show((cur + 1) % STEPS.length); tick(); }, stepDur); };
  tabs.forEach((b, i) => b.addEventListener("click", () => { show(i); tick(); }));
  root.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; hover = true; root.classList.add("paused"); clearTimeout(timer); });
  root.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; hover = false; root.classList.remove("paused"); show(cur); tick(); });
  new IntersectionObserver(es => {
    const was = seen; seen = es[0].isIntersecting;
    if (seen) eager();
    root.classList.toggle("paused", !seen);
    if (seen && !was) { replay(cur); show(cur); tick(); } else if (!seen) clearTimeout(timer);
  }, { threshold: .35 }).observe(root);
  if (still) root.classList.add("still");

  const qs = new URLSearchParams(location.search), q = qs.get("ct");
  if (qs.has("ctstatic")) { root.classList.add("ct-static"); seen = false; hover = true; eager(); }
  show(q !== null ? Math.min(STEPS.length - 1, Math.max(0, +q)) : 0);
};
document.querySelectorAll("[data-container-story]").forEach(init);
})();
