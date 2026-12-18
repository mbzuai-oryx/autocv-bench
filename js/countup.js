{
  const nums = [...document.querySelectorAll(".stats dt")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (nums.length && !still && "IntersectionObserver" in window) {
    const goal = nums.map(el => parseInt(el.textContent, 10));
    nums.forEach(el => { el.textContent = "0"; });
    const ease = t => 1 - Math.pow(1 - t, 3);
    const run = () => {
      const t0 = performance.now(), dur = 1300;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur);
        nums.forEach((el, i) => { el.textContent = String(Math.round(goal[i] * ease(t))); });
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); }
    }, { threshold: 0.6 });
    io.observe(document.querySelector(".stats"));
  }
}
