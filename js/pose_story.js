(() => {
const init = root => {

  const AUTO = root.dataset.pace === "auto";
  const SPEED = Math.max(0.25, parseFloat(root.dataset.speed) || 1);
  const RATE = AUTO ? Math.max(0.25, parseFloat(root.dataset.rate) || 1) : SPEED;
  const A = "assets/pose_story/";
  const OR = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-oracle"/></svg>';
  const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const X = (x, y) => `left:${(x / 6.4).toFixed(2)}%;top:${(y / 4.8).toFixed(2)}%`;
  const CAD = [[14, "Mug"], [1, "Coffee Can"], [6, "Tuna Can"], [19, "Large Clamp"], [20, "XL Clamp"]];

  const STEPS = [
    { tab: "Task", sub: "Unseen Objects", dur: 7000, hold: 3.0,
      kick: "The Problem", title: "Estimate 6D Poses of Unseen Objects",
      text: "Predict the 3D rotation and translation of each listed object from one RGB-D image. Only textured CAD models are given, with no training images.",
      chips: ["RGB-D Input", "CAD Models Only", "No Training Images"] },
    { tab: "Build Pipeline", sub: "51.3 AR", dur: 9500, hold: 1.4,
      kick: "Rounds 2–4", title: "Assemble a Zero-Training Pipeline",
      gain: ["First end-to-end run", "51.3", "AR"], at: 3.0 },
    { tab: "Visual Audit", sub: "Visual Oracle", dur: 11000, hold: 1.8, oracle: true,
      kick: "Round 4", title: "Inspect Predicted Poses on an Unlabeled Scene",
      pts: ["Unlabeled test scene: no metric can score it", "Rendered poses expose two errors"],
      found: [["Tuna can assigned to a tiny corner mask", 2.7], ["Clamps 19 and 20 share one mask", 3.9]], foundBy: "Coding agent, visual check of the Round 4 overlay", at: 1.6 },
    { tab: "Fix Masks", sub: "65.2 AR", dur: 11000, hold: 1.8, oracle: true,
      kick: "Rounds 5–7", title: "Turn the Visual Finding into a Stage-1 Redesign",
      text: "Neon traces both errors to mask assignment: SAM 2.1 returns one mask for both cans, and both clamps select the same mask.",
      quote: ["Overlay checked visually: cup, coffee can, tuna, both clamps outlined on the right objects.", "Coding agent, Round 6"],
      gain: ["Validation AR", "51.3 → 65.2", ""], at: 2.6 },
    { tab: "Fix Scoring", sub: "0.5 → 69.4 AR", dur: 11000, hold: 2.0,
      kick: "Round 7", title: "Score All Candidate Masks in One Call",
      pts: ["Refines poses for the top-3 masks per object", 'Separate ScoreNet calls: AR collapses to <b class="x">0.5</b>', "One pooled call over 96 poses: <b>69.4</b>"], at: 1.2 },
    { tab: "Final Poses", sub: "82.2 Test AR", dur: 9500, hold: 2.8,
      kick: "Rounds 8–12", title: "Accurate Poses for All Five Objects",
      text: "Adaptive candidate counts and pruning from 252 to 48 pose hypotheses keep the test run within its time budget.",
      chips: ["Adaptive Top-K Masks", "Hypothesis Pruning"],
      gain: ["Test AR", "82.2", ""], at: 1.0 },
  ];

  const tag = (cls, html) => `<span class="ps-tag ${cls}">${html}</span>`;
  const f0 = `<div class="ps-fr fimg"><img src="${A}scene.jpg" alt="RGB image of a cluttered table with a red mug on a coffee can, a tuna can and two spring clamps" loading="lazy">
    <div class="ps-cad"><p>Given: Textured CAD Models</p><div>${CAD.map(([i, n]) => `<figure><img src="${A}cad_${i}.png" alt="" loading="lazy"><figcaption>${n}</figcaption></figure>`).join("")}</div></div>
    ${tag("br", "Unlabeled Test Scene")}</div>`;

  const card = (k, n, b, s, im, extra = "") => `<div class="psp-c" style="--k:${k}"><div class="hd"><i>${n}</i><div><b>${b}</b><small>${s}</small></div></div>${im ? `<div class="im">${im}${extra}</div>` : ""}</div>`;
  const arr = k => `<span class="psp-a" style="--k:${k}">${ARR}</span>`;
  const f1 = `<div class="ps-fr fdia"><div class="psp">
    ${card(0, 1, "SAM 2.1", "Propose Object Masks", `<img src="${A}sam_masks.jpg" alt="SAM 2.1 masks on the scene" loading="lazy">`)}${arr(1)}
    ${card(1, 2, "DINOv2", "Match Masks to CAD Views", `<img class="ct" src="${A}templates_tall.png" alt="Rendered CAD views of each object" loading="lazy">`)}${arr(2)}
    ${card(2, 3, "FoundationPose", "Refine and Score Poses", `<img src="${A}r4_poses.jpg" alt="First predicted poses" loading="lazy">`, tag("bl", "First Output"))}
    <div class="psp-cadin"><div class="psp-c" style="--k:3"><div class="hd"><i>${OR.replace('use href="#i-oracle"', 'path d="M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="2"')}</i><div><b>CAD Models</b><small>Textured Meshes</small></div></div><div class="th">${CAD.map(([i]) => `<img src="${A}cad_${i}.png" alt="" loading="lazy">`).join("")}</div></div></div>
    ${arr(3).replace('class="psp-a"', 'class="psp-a psp-a2"')}
    <div class="psp-ren"><span class="psp-link" style="left:24%"><svg viewBox="0 0 12 28" preserveAspectRatio="none" aria-hidden="true"><path d="M6 27V3M1.5 7.5 6 2.5l4.5 5"/></svg><em>CAD Templates</em></span><span class="psp-link" style="left:76%"><svg viewBox="0 0 12 28" preserveAspectRatio="none" aria-hidden="true"><path d="M6 27V3M1.5 7.5 6 2.5l4.5 5"/></svg><em>Renders</em></span>
      <div class="psp-c" style="--k:3"><div class="hd"><i>4</i><div><b>Custom OpenGL Renderer</b><small>252 Views in 2 ms</small></div></div><div class="psp-tm"><img src="${A}templates.png" alt="" loading="lazy"></div></div></div>
  </div></div>`;

  const f2 = `<div class="ps-fr fimg"><img src="${A}r4_poses.jpg" alt="Round 4 overlay: rendered CAD models at the predicted poses; the tuna can model sits in the image corner" loading="lazy">
    <div class="ps-scan"></div>
    <svg class="ps-ov" viewBox="0 0 640 480" preserveAspectRatio="none" aria-hidden="true">
      <ellipse class="cl dsh" cx="390" cy="328" rx="58" ry="40" style="--d:1.7s"/>
      <path class="ar" d="M446 348 Q 500 336 526 386" style="--d:2.1s"/>
      <path class="ah" d="M534 398 l-15 -6 l10 -10 z" style="--d:2.7s"/>
      <circle class="cl" cx="590" cy="406" r="58" style="--d:2.2s"/>
      <ellipse class="cl" cx="222" cy="357" rx="138" ry="58" style="--d:3.6s"/>
      <ellipse class="cl dsh" cx="474" cy="254" rx="52" ry="104" style="--d:4.1s"/>
    </svg>
    <span class="ps-co" style="right:1.5%;top:${(312 / 4.8).toFixed(2)}%;--d:2.7s">Tuna Can in the Corner</span>
    <span class="ps-co" style="${X(84, 272)};--d:3.9s">Both Clamps on One Mask</span>
    <span class="ps-co" style="right:1.5%;top:${(112 / 4.8).toFixed(2)}%;--d:4.4s">This Clamp Has No Pose</span>
    ${tag("tl or", OR + "Visual Oracle")}${tag("bl", "Round 4 Overlay from the Run")}</div>`;

  const crop = (src, alt, extra = "") => `<div class="pf-im"><img src="${A}${src}" alt="${alt}" loading="lazy">${extra}</div>`;
  const f3 = `<div class="ps-fr fdia"><div class="pf">
    <div class="pf-pair">
      <div class="pf-p" style="--k:0">${crop("sam_masks.jpg", "SAM 2.1 masks: the coffee can and tuna can form one mask", '<span class="pf-ring" style="left:55.5%;top:32.9%;width:29%;height:44%"></span>')}<p><b>Before</b>SAM 2.1: Two Cans, One Mask</p></div>
      <span class="pf-arr">${ARR}</span>
      <div class="pf-p" style="--k:1">${crop("r6_masks.jpg", "Round 6 masks: each object outlined separately")}<p><b>After</b>Round 6: One Mask per Object</p>${tag("tr or", OR + "Visual Re-Check")}</div>
    </div>
    <div class="pf-fix">
      <div style="--k:2"><b>Depth Splitting</b><small>Split masks at depth jumps</small></div>
      <div style="--k:3"><b>Color Matching</b><small>CIE-LAB chromaticity term</small></div>
      <div style="--k:4"><b>Hungarian Assignment</b><small>One mask per listed object</small></div>
    </div></div></div>`;

  const bar = v => `<div class="pss-bar"><p><span>Mask Chosen per Object</span></p><div class="pss-t">${v.map((x, j) => `<i class="m${j + 1}" style="width:${x}%" title="Mask ${j + 1}: ${x}%">${x >= 9 ? x + "%" : ""}</i>`).join("")}</div></div>`;
  const f4 = `<div class="ps-fr fdia"><div class="pss">
    <p class="pss-hd"><span>Top-3 Masks per Object (Mask 1 = Stage-1 Choice)</span>${ARR.replace("<svg", '<svg style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2"')}<span>32 Refined Poses per Mask</span></p>
    <div class="pss-cols">
      <div class="pss-col bad" style="--k:0"><h5>Separate ScoreNet Calls</h5>
        <div class="pss-fl">${[1, 2, 3].map(i => `<div class="pss-row"><span class="pss-mk m${i}">Mask ${i}</span><i class="pss-ln"></i><span class="pss-sn">ScoreNet</span></div>`).join("")}</div>
        <p class="pss-why">Each call ranks only its own poses: wrong masks often score +10 to +45, the right mask −20 to −60.</p>
        ${bar([6.0, 45.5, 48.6])}
        <div class="pss-big">0.5<small>Val AR</small></div></div>
      <div class="pss-col good" style="--k:1"><h5>One ScoreNet Tournament</h5>
        <div class="pss-tour"><div class="pss-stk">${[1, 2, 3].map(i => `<span class="pss-mk m${i}">Mask ${i}</span>`).join("")}</div>
          <svg viewBox="0 0 22 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16 C 14 16 10 55 22 55 M0 55 H22 M0 94 C 14 94 10 55 22 55"/></svg>
          <span class="pss-sn">ScoreNet<br>96 Poses, One Call</span></div>
        <p class="pss-why">Cross-hypothesis attention compares the poses of all masks directly.</p>
        ${bar([87.3, 7.8, 4.9])}
        <div class="pss-big">69.4<small>Val AR</small></div></div>
    </div></div></div>`;

  const f5 = `<div class="ps-fr fcmp"><div class="ps-cmp">
    <img src="${A}r4_poses.jpg" alt="Round 4 predicted poses" loading="lazy">
    <div class="aft"><img src="${A}final_poses.jpg" alt="Final delivered poses: all five CAD models aligned with the objects" loading="lazy"></div>
    <div class="hdl"><i></i></div>
    <input type="range" min="0" max="100" value="50" aria-label="Compare Round 4 and final poses">
    ${tag("bl", "Round 4")}${tag("br", "Final Delivered Poses")}</div></div>`;

  const stepHTML = s => `<div class="ps-t"><p class="ps-kick">${s.oracle ? `<span class="or">${OR}Visual Oracle</span>` : ""}<span>${s.kick}</span></p><h4>${s.title}</h4>${s.text ? `<p>${s.text}</p>` : ""}` +
    (s.pts ? `<ul class="ps-pts">${s.pts.map((t, j) => `<li style="--i:${j}">${t}</li>`).join("")}</ul>` : "") +
    (s.found ? `<div class="ps-found"><p class="h">${OR}Found by the Visual Check</p><ul>${s.found.map(([t, d]) => `<li style="--d:${d}s">${t}</li>`).join("")}</ul><cite>${s.foundBy}</cite></div>` : "") +
    (s.quote ? `<blockquote class="ps-q">“${s.quote[0]}”<cite>${s.quote[1]}</cite></blockquote>` : "") +
    (s.chips ? `<div class="ps-chips">${s.chips.map(c => `<span>${c}</span>`).join("")}</div>` : "") +
    (s.gain ? `<p class="ps-gain" style="--g:${s.at || .3}s"><span>${s.gain[0]}</span><b>${s.gain[1].replace("0.5", '<span class="x">0.5</span>')}</b>${s.gain[2] ? `<span>${s.gain[2]}</span>` : ""}</p>` : "") + `</div>`;

  root.innerHTML = `<div class="ps-top"><div>
      <span class="ps-pill">${OR}Example</span>
      <h3>Robot Grasping of Unseen Objects</h3>
      <p class="ps-meta"><img src="assets/logos/gemini.png" alt=""><span class="nm">Neon</span><span class="sep">·</span><span class="ex">CV Expert</span><span class="sep">·</span><span>6D Object Pose Estimation</span></p></div>
      </div>
    <div class="ps-tabs" role="tablist" aria-label="Development steps">${STEPS.map((s, i) => `<button type="button" role="tab" aria-selected="false"${s.oracle ? ' class="or"' : ""}><span class="num">${s.oracle ? OR : i + 1}</span><span><b>${s.tab}</b><small>${s.sub}</small></span><i class="prog"></i></button>`).join("")}</div>
    <div class="ps-body"><div class="ps-stage">${f0}${f1}${f2}${f3}${f4}${f5}</div>
      <div class="ps-side"><div class="ps-txt">${STEPS.map(stepHTML).join("")}</div>
        <div class="ps-chart"><p class="ttl">AR During Development<span>Validation: LM-O · Test: YCB-V</span></p><svg viewBox="0 0 470 170" role="img" aria-label="AR by round"></svg></div></div></div>`;

  const tabs = [...root.querySelectorAll(".ps-tabs button")], frames = [...root.querySelectorAll(".ps-fr")];
  const texts = [...root.querySelectorAll(".ps-t")], svg = root.querySelector(".ps-chart svg");

  const PTS = [
    ["First Run", "R4", 51.3, 1, "main"], ["Mask Fix", "R7", 65.2, 3, "main"], ["Separate", "R7", 0.5, 4, "bad"],
    ["Tournament", "R7", 69.4, 4, "main"], ["Final", "R12", 70.3, 5, "main"], ["Test", "YCB-V", 82.2, 5, "test"]];
  const HI = [[], [0], [0], [1], [2, 3], [4, 5]], ORC = [[0, 2], [1, 3]];
  const W = 470, L = 34, R = 14, T = 22, B = 38, H = 170;
  const xs = i => L + 26 + i * ((W - L - R - 52) / 5) + (i === 5 ? 10 : 0), ys = v => T + (100 - v) / 100 * (H - T - B);
  const drawChart = cur => {
    const vis = i => PTS[i][3] <= cur;
    let s = [0, 25, 50, 75, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const xd = (xs(4) + xs(5)) / 2;
    s += `<line x1="${xd}" x2="${xd}" y1="${T - 6}" y2="${H - B}" stroke="var(--line-2)" stroke-dasharray="3 4"/>`;

    s += `<line x1="${xd + 4}" x2="${W - R}" y1="${ys(27.6)}" y2="${ys(27.6)}" stroke="var(--human)" stroke-width="2" stroke-dasharray="5 4"/><text x="${xs(5)}" y="${ys(27.6) + 15}" text-anchor="middle" style="fill:var(--human);font-weight:700;font-size:11px">Human 27.6</text>`;
    const seg = (a, b, st) => `<line${PTS[b][3] === cur || PTS[a][3] === cur ? ' class="new"' : ""} x1="${xs(a)}" y1="${ys(PTS[a][2])}" x2="${xs(b)}" y2="${ys(PTS[b][2])}" ${st}/>`;
    const mainOn = "stroke=\"var(--m2)\" stroke-width=\"2.6\"", ghost = "stroke=\"var(--line-2)\" stroke-width=\"2\" stroke-dasharray=\"3 4\"";
    [[0, 1], [1, 3], [3, 4]].forEach(([a, b]) => s += seg(a, b, vis(b) ? mainOn : ghost));
    [[1, 2], [2, 3]].forEach(([a, b]) => s += seg(a, b, vis(2) ? 'stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 4"' : 'stroke="transparent"'));
    PTS.forEach(([lab, rd, v, st, kind], i) => {
      const on = vis(i), cu = HI[cur].includes(i), x = xs(i), y = ys(v);
      const col = kind === "bad" ? "var(--bad)" : "var(--m2)", fill = kind === "test" ? "var(--card)" : col;
      s += `<g class="pt${cu ? " cur" : ""}${st === cur ? " new" : ""}" data-step="${st}" style="opacity:${on ? 1 : .28}"><title>${lab} (${rd}): ${v} AR</title>`;
      if (cu) s += `<circle cx="${x}" cy="${y}" r="11" fill="${col}" opacity=".18"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${cu ? 6.5 : 5}" fill="${on ? fill : "var(--card)"}" stroke="${on ? col : "var(--line-2)"}" stroke-width="2.4"/>`;
      if (on) s += kind === "bad" ? `<text class="v" x="${x + 10}" y="${y + 4}" style="fill:var(--bad)">${v}</text>` : `<text class="v" x="${x}" y="${y - 12}" text-anchor="middle">${v}</text>`;
      s += `<text x="${x}" y="${H - B + 16}" text-anchor="middle" style="font-weight:${cu ? 700 : 500};fill:${cu ? "var(--ink)" : "var(--muted)"}">${lab}</text><text x="${x}" y="${H - B + 29}" text-anchor="middle" style="font-size:10px">${rd}</text></g>`;
    });
    ORC.forEach(([p, from]) => { if (cur >= from) s += `<use class="orc${cur === from ? " new" : ""}" href="#i-oracle" x="${xs(p) - 9}" y="${ys(PTS[p][2]) - 40}" width="18" height="18" style="color:var(--acc)"/>`; });
    svg.innerHTML = s;
    svg.querySelectorAll(".pt").forEach(g => g.addEventListener("click", () => { show(+g.dataset.step); tick(); }));
  };

  const cmp = root.querySelector(".ps-cmp"), rng = cmp.querySelector("input");
  let touched = false, raf = 0;
  const setP = v => cmp.style.setProperty("--p", v + "%");
  rng.addEventListener("input", () => { touched = true; cancelAnimationFrame(raf); setP(rng.value); });
  const sweep = () => {
    if (touched || still) { setP(rng.value); return; }
    const t0 = performance.now(), D = 2200 / RATE, a = 100, b = 50;
    cancelAnimationFrame(raf);
    const go = t => { const k = Math.min(1, (t - t0 - 600 / RATE) / D), e = k < 0 ? 0 : 1 - Math.pow(1 - k, 3), v = a + (b - a) * e; setP(v.toFixed(2)); rng.value = v; if (k < 1) raf = requestAnimationFrame(go); };
    setP(a); raf = requestAnimationFrame(go);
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
        if (isFinite(e)) end = Math.max(end, e / RATE);
      });
      if (AUTO) {
        if (i === 5) end = Math.max(end, (600 + 2200) / RATE);
        stepDur = end + s.hold * 1000;
        root.style.setProperty("--dur", stepDur + "ms");
      }
    }
    if (i === 5) sweep();
  };
  const tick = () => { clearTimeout(timer); if (!still && !hover && seen) timer = setTimeout(() => { show((cur + 1) % STEPS.length); tick(); }, stepDur); };
  tabs.forEach((b, i) => b.addEventListener("click", () => { show(i); tick(); }));
  root.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; hover = true; root.classList.add("paused"); clearTimeout(timer); });
  root.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; hover = false; root.classList.remove("paused"); show(cur); tick(); });
  new IntersectionObserver(es => {
    const was = seen; seen = es[0].isIntersecting;
    root.classList.toggle("paused", !seen);
    if (seen && !was) { show(cur); tick(); } else if (!seen) clearTimeout(timer);
  }, { threshold: .35 }).observe(root);
  if (still) root.classList.add("still");
  if (root.hasAttribute("data-video")) {

    hover = true; seen = false;
    window.__poseStory = {
      n: STEPS.length,
      go(i, lt, xf = 0.6, p = null, dur = null) {
        if (cur !== i || !texts[i].classList.contains("on")) show(i);
        if (dur) root.style.setProperty("--dur", dur + "ms");
        const fading = i > 0 && lt < xf, prev = frames[i - 1];
        frames.forEach((f, j) => { f.classList.toggle("on", j === i || (fading && f === prev)); f.style.opacity = ""; f.style.visibility = ""; });
        void root.offsetWidth;

        document.getAnimations().forEach(a => { a.pause(); const t = a.effect && a.effect.target; a.currentTime = fading && t && prev.contains(t) ? 1e6 : Math.max(0, lt * 1000); });
        if (fading) { const k = lt / xf; prev.style.visibility = "visible"; prev.style.opacity = String(1 - k); frames[i].style.opacity = String(k); }
        if (p !== null) setP(p.toFixed(2));
        clearTimeout(timer); cancelAnimationFrame(raf);
      } };
    show(0);
    return;
  }
  show(0);
};
new Set(document.querySelectorAll("#pose-story, [data-pose-story]")).forEach(init);
})();
