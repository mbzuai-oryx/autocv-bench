(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const root = document.documentElement;
  const btn = document.getElementById("theme-btn");
  const sys = matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme === "light" || root.dataset.theme === "dark" ? root.dataset.theme : (sys.matches ? "dark" : "light");
  function paintBtn() {
    if (!btn) return;
    const light = current() === "light";
    btn.classList.toggle("is-light", light);
    btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
  }
  if (btn) btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("acv-theme", next); } catch (e) {   }
    paintBtn();
  });
  sys.addEventListener("change", paintBtn);
  new MutationObserver(paintBtn).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  paintBtn();

  const header = document.querySelector(".site-header");
  const hero = document.getElementById("hero");
  const solid = () => header && header.classList.toggle("solid", scrollY > (hero ? hero.offsetHeight - 80 : 40));
  addEventListener("scroll", solid, { passive: true });
  solid();

  const cv = document.getElementById("kaleido");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const names = ["port", "retail", "xray", "sports"];
    const imgs = [];
    let loaded = 0, W = 0, H = 0, R = 0, dpr = 1, raf = 0, visible = true, t0 = performance.now();
    const SEG = 12, HOLD = 7000, FADE = 2200;

    names.forEach((n, i) => {
      const im = new Image();
      im.onload = () => { imgs[i] = im; if (++loaded === 1) start(); };
      im.src = `assets/hero/${n}.jpg`;
    });

    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      R = Math.hypot(W, H) / 2 + 4;
    }

    function wedge(im, t, alpha) {
      if (!im || alpha <= 0) return;
      const a = (Math.PI * 2) / SEG;

      const s = Math.max(R * 0.9, 760) / Math.min(im.width, im.height);
      const w = im.width * s, h = im.height * s;
      const ox = -w * 0.06 + Math.sin(t * 0.00011) * R * 0.07;
      const oy = -h * 0.12 + Math.cos(t * 0.00008) * R * 0.06;
      ctx.globalAlpha = alpha;
      for (let i = 0; i < SEG; i++) {
        ctx.save();

        if (i % 2) { ctx.rotate((i + 1) * a); ctx.scale(1, -1); } else ctx.rotate(i * a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, -0.002, a + 0.002);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(im, ox, oy, w, h);
        ctx.restore();
      }
    }

    function frame(now) {
      const t = now - t0;
      const ready = imgs.filter(Boolean);
      const k = Math.floor(t / HOLD), local = t % HOLD;
      const cur = ready[k % ready.length], nxt = ready[(k + 1) % ready.length];
      const mix = Math.max(0, (local - (HOLD - FADE)) / FADE);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2);
      ctx.rotate(t * 0.000035);
      wedge(cur, t, 1);
      if (nxt !== cur) wedge(nxt, t, mix);
      ctx.globalAlpha = 1;
      if (!still && visible) raf = requestAnimationFrame(frame);
    }

    function start() {
      size();
      frame(performance.now());
      cv.classList.add("ready");
      hero && hero.classList.add("ready");
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (visible && !still) raf = requestAnimationFrame(frame);
      }).observe(cv);
    }
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (loaded) { size(); frame(performance.now()); } }, 120); });
  } else if (hero) hero.classList.add("ready");
})();
