"use strict";
// Load and play each card video only when it is near the screen.
(() => {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) e.target.play().catch(() => { });
    else e.target.pause();
  }), { rootMargin: "300px 0px" });
  document.querySelectorAll(".step video").forEach(v => {
    v.muted = true;
    io.observe(v);
  });
})();