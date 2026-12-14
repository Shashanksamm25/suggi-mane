"use strict";
// Play each card video only while it is on screen; pause it otherwise.
(() => {
  const vids = document.querySelectorAll(".step video");
  vids.forEach(v => {
    v.muted = true;
    const src = (v.querySelector("source") || {}).src;
    if (src) {                                   // use V5.jpg etc. as poster if it exists
      const url = src.replace(/\.\w+$/, ".jpg"), img = new Image();
      img.onload = () => { v.poster = url; };
      img.src = url;
    }
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) v.play().catch(() => {});
    else v.pause();
  }), { rootMargin: "150px", threshold: 0.1 });
  vids.forEach(v => io.observe(v));
})();
