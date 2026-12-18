(() => {
  const MQ = matchMedia("(max-width: 640px)");
  const $ = s => document.querySelector(s);

  function swipe(el, sel) {
    if (!el || el.dataset.mcar) return;
    el.dataset.mcar = "1";
    el.classList.add("m-car");
    const items = () => [...el.children].filter(c => c.matches(sel));
    const n = items().length;
    const dots = document.createElement("div");
    dots.className = "m-dots";
    dots.innerHTML = items().map((_, i) => `<button type="button" aria-label="Show ${i + 1} of ${n}"></button>`).join("");
    el.after(dots);
    const bs = [...dots.children];
    const pad = () => parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const sync = () => {
      const its = items(), x = el.scrollLeft, p = pad();
      let k = 0;
      if (x >= el.scrollWidth - el.clientWidth - 2) k = its.length - 1;
      else its.forEach((c, i) => { if (Math.abs(c.offsetLeft - p - x) < Math.abs(its[k].offsetLeft - p - x)) k = i; });
      bs.forEach((b, i) => b.setAttribute("aria-current", String(i === k)));
    };
    let raf = 0;
    el.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    dots.addEventListener("click", e => {
      const i = bs.indexOf(e.target.closest("button"));
      if (i >= 0) el.scrollTo({ left: items()[i].offsetLeft - pad(), behavior: "smooth" });
    });
    sync();
  }

  const gal = $("#gal");
  function wrapGal() {
    if (!gal || !gal.querySelector(":scope > .gc")) return;
    let strip = null;
    for (const c of [...gal.children]) {
      if (!c.classList.contains("gc")) continue;
      if (c.classList.contains("first") || !strip) {
        strip = document.createElement("div");
        strip.className = "m-strip";
        gal.insertBefore(strip, c);
      }
      strip.append(c);
    }
  }
  function unwrapGal() {
    if (!gal) return;
    gal.querySelectorAll(":scope > .m-strip").forEach(s => s.replaceWith(...s.children));
  }

  const tbl = $("#restable");
  function addMetric() {
    if (!tbl) return;
    tbl.querySelectorAll("tbody tr").forEach(tr => {
      const c = tr.cells[0], m = tr.querySelector("td.m");
      if (c && m && !c.querySelector(".m-met")) c.insertAdjacentHTML("beforeend", `<small class="m-met">${m.innerHTML}</small>`);
    });
  }
  function addToggle() {
    const card = tbl && tbl.closest(".tbl");
    if (!card || card.querySelector(".m-tog")) return;
    card.dataset.mset = "A";
    const t = document.createElement("div");
    t.className = "seg m-tog";
    t.setAttribute("role", "group");
    t.setAttribute("aria-label", "Evaluation setting");
    t.innerHTML = `<button type="button" data-k="A" aria-pressed="true">Independent CV Agent</button><button type="button" data-k="E" aria-pressed="false">CV Expert</button>`;
    t.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      card.dataset.mset = b.dataset.k;
      t.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
    card.querySelector(".scroll").before(t);
  }

  function bib() {
    const src = $("#bibtex"), box = src && src.closest(".bib");
    if (!box || box.querySelector(".m-bib")) return;
    const esc = t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const lines = src.textContent.trim().split("\n"), out = [];
    for (const l of lines) {
      if (/^\s+\w+\s*=/.test(l) || /^[@}]/.test(l) || !out.length) out.push(l.trim().replace(/\s*=\s*/, " = "));
      else out[out.length - 1] += " " + l.trim();
    }
    const d = document.createElement("div");
    d.className = "m-bib";
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = out.map((l, i) => `<span${i && i < out.length - 1 ? ' class="f"' : ""}>${esc(l)}</span>`).join("");
    box.append(d);
  }

  const tip = $("#tip");
  function sheet(e) {
    if (!MQ.matches || !tip) return;
    const b = e.target.closest(".tile");
    const t = b && ((window.ACV && window.ACV.tasks) || []).find(x => x.id === b.dataset.id);
    if (t && typeof taskTip === "function") {
      tip.innerHTML = taskTip(t);
      tip.classList.add("show", "m-sheet");
    } else if (!e.target.closest("#tip")) {
      tip.classList.remove("show");
    }
  }

  function examples() {
    const sh = $("#oracle-example .shell"), cards = sh ? [...sh.children].filter(c => c.classList.contains("ps")) : [];
    if (cards.length < 2 || sh.querySelector(".m-ex")) return null;
    const w = document.createElement("div");
    w.className = "m-ex";
    sh.insertBefore(w, cards[0]);
    w.append(...cards);
    return w;
  }

  let ready = false;
  function setup() {
    if (ready) { wrapGal(); return; }
    ready = true;
    swipe($(".intro"), ".ip");
    swipe($(".cv4"), ".cvp");
    swipe($(".sty2 .cmp"), ".cmp-col");
    swipe($("#vx-when .vs"), ".vs-step");
    swipe(examples(), ".ps");
    wrapGal();
    if (gal) new MutationObserver(() => { if (MQ.matches) wrapGal(); }).observe(gal, { childList: true });
    addMetric();
    if (tbl) new MutationObserver(addMetric).observe(tbl, { childList: true });
    addToggle();
    bib();
    document.addEventListener("click", sheet);
    addEventListener("scroll", () => tip && tip.classList.remove("m-sheet"), { passive: true });
  }
  if (MQ.matches) setup();
  MQ.addEventListener("change", e => {
    if (e.matches) setup();
    else { unwrapGal(); if (tip) tip.classList.remove("show", "m-sheet"); }
  });
})();
