{
  const $ = s => document.querySelector(s);
  const M = [["Astra", "openai", 0], ["Fable", "claude", 1], ["Neon", "gemini", 2], ["Muse", "meta", 3]];
  const logo = (k, sz) => `<img src="assets/logos/${M[k][1]}.png" alt="" width="${sz}" height="${sz}">`;
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>';

  const STEPS = [
    ["Initial Data Inspection", "Examines raw samples and labels before building a first baseline.", [2], [85]],
    ["Visual Oracle Auditing", "Inspects rendered predictions mid-run to judge quality beyond scalar metrics.", [1, 0], [86, 78]],
    ["Visual-to-Code Actions", "Turns visual observations into modeling ideas, diagnostics or pipeline changes.", [0, 1], [83, 81]]];
  const IMGS = [["assets/oracle/inspect.jpg", "50% 50%"], ["assets/oracle/audit.jpg", "50% 50%"], ["assets/oracle/refine.jpg", "50% 50%"]];
  const row = imgs => `<div class="vs">` + STEPS.map(([t, d, who, pct], k) =>
    `${k ? `<i class="vs-arr" aria-hidden="true">${CHEV}</i>` : ""}<figure class="vs-step">
      <div class="vs-img"><img src="${imgs[k][0]}" alt="" style="object-position:${imgs[k][1]}"></div>
      <figcaption><span class="vs-t"><span class="vs-n">${k + 1}</span><b>${t}</b></span><p>${d}</p>
        <span class="vs-who" title="${who.map((i, j) => `${M[i][0]}: ${pct[j]}% of runs`).join(", ")}">Most often${who.map(i => `<span style="--c:var(--m${M[i][2]}t)">${logo(i, 16)}${M[i][0]}</span>`).join("")}</span>
      </figcaption></figure>`).join("") + `</div>`;
  $("#vx-when").innerHTML = `<div class="vx-h"><h3>Visual Inspection and Diagnosis</h3><span>Example: malaria parasite detection in blood smears</span></div>` +
    `<div class="vs-set">${row(IMGS)}</div>`;

  const ROLES = [
    ["Data & Domain Exploration", "#ef8d7a", "Raw images and train–test pairs reveal object scale, scene layout and domain shifts.",
     '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>'],
    ["Prediction Diagnosis", "#f4c04e", "Prediction overlays show why a model failed; on unlabeled test scenes, vision is the sole judge.",
     '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M8.5 11h5M11 8.5v5"/>'],
    ["Input & Transform Refinement", "#c49ad3", "Crops, warps and custom transforms are checked for clipping, misalignment or artifacts.",
     '<path d="M6 2v16h16"/><path d="M2 6h16v16"/>'],
    ["Annotation Analysis", "#6cc3b8", "Ground truth is checked against the pixels: labeling conventions, scope and missing labels.",
     '<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>']];
  const MIX = [[33, 47, 15, 5], [19, 53, 13, 15], [55, 17, 19, 9], [41, 33, 18, 8]];
  $("#vx-ways").innerHTML = `<div class="vx-h"><h3>How Agents Use Direct Vision</h3><span>Independent CV Agent</span></div>
    <div class="vy">
      <div class="vy-roles">${ROLES.map(([t, c, d, ic]) =>
        `<div class="vr" style="--c:${c}"><span class="vr-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></span><div><b>${t}</b><p>${d}</p></div></div>`).join("")}</div>
      <figure class="vy-chart" role="img" aria-label="Share of visual-oracle episodes per role for each model: ${M.map((m, i) => `${m[0]} ${ROLES.map((r, j) => `${r[0]} ${MIX[i][j]}%`).join(", ")}`).join("; ")}">
        <div class="vy-plot">
          <div class="vy-axis">${[100, 75, 50, 25, 0].map(v => `<span style="bottom:${v}%">${v}%</span>`).join("")}</div>
          <div class="vy-area">${[100, 75, 50, 25, 0].map(v => `<i class="vy-grid" style="bottom:${v}%"></i>`).join("")}
            ${M.map((m, i) => `<div class="vy-col"><span class="vy-bar">${MIX[i].map((x, j) =>
              `<i style="height:${x}%;background:${ROLES[j][1]}" title="${ROLES[j][0]}: ${x}%">${x >= 12 ? x : ""}</i>`).join("")}</span></div>`).join("")}
          </div>
        </div>
        <div class="vy-names">${M.map((m, i) => `<span style="--c:var(--m${m[2]}t)">${logo(i, 16)}${m[0]}</span>`).join("")}</div>
      </figure>
    </div>`;
}
