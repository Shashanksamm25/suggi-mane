const $ = <T extends HTMLElement>(s: string): T => document.querySelector(s) as T;
const $$ = <T extends HTMLElement>(s: string): NodeListOf<T> => document.querySelectorAll(s) as NodeListOf<T>;

// Loader
window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("hide"), 800));

// Header + back-to-top
window.addEventListener("scroll", () => {
  $("#header").classList.toggle("scrolled", scrollY > 60);
  $("#backTop").classList.toggle("show", scrollY > 500);
});
$("#backTop").onclick = () => scrollTo({ top: 0, behavior: "smooth" });

// Mobile menu
$("#menuToggle").onclick = () => $("#nav").classList.toggle("open");
$$("nav a").forEach(a => (a.onclick = () => $("#nav").classList.remove("open")));

// Scroll reveal with stagger
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("active"); const el = e.target as HTMLElement; setTimeout(() => (el.style.transitionDelay = "0s"), 1500); io.unobserve(e.target); }
}), { threshold: 0.15 });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 0.12}s`; io.observe(el); });

// Counters
let counted = false;
const statsEl = document.querySelector<HTMLElement>("#stats");
const statsObserver = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || counted) return;
  counted = true;
  $$<HTMLElement>(".counter").forEach(c => {
    const target = Number(c.dataset.t); let n = 0;
    const tick = () => { n += Math.max(1, target / 60); c.textContent = String(Math.min(target, Math.ceil(n))); if (n < target) requestAnimationFrame(tick); };
    tick();
  });
}, { threshold: 0.5 });
if (statsEl) statsObserver.observe(statsEl); // safe even if the stats section is removed

// Dishes slider (+ filter)
const sliderEl = $(".slider"), track = $("#track"), viewport = $("#viewport"), dotsBox = $("#sliderDots");
const slides = Array.from($$(".g-item")) as HTMLElement[];
const GAP = 20;
let idx = 0, timer = 0, moved = false, startX = 0;
const perView = (): number => (innerWidth < 700 ? 1 : innerWidth < 1000 ? 2 : 3);
const maxIdx = (): number => Math.max(0, slides.filter(s => !s.classList.contains("hide")).length - perView());
function layout(): void {
  const pv = perView(), w = (viewport.clientWidth - 8 - GAP * (pv - 1)) / pv, max = maxIdx();
  slides.forEach(s => (s.style.flex = `0 0 ${w}px`));
  idx = Math.min(idx, max);
  track.style.transform = `translateX(${-idx * (w + GAP)}px)`;
  if (dotsBox.children.length !== max + 1) {
    dotsBox.innerHTML = "";
    for (let i = 0; i <= max; i++) {
      const d = document.createElement("span");
      d.className = "sdot"; d.onclick = () => { idx = i; layout(); restart(); };
      dotsBox.appendChild(d);
    }
  }
  Array.from(dotsBox.children).forEach((d, i) => d.classList.toggle("active", i === idx));
}
const move = (dir: number): void => { const max = maxIdx(); idx += dir; if (idx > max) idx = 0; if (idx < 0) idx = max; layout(); };
const restart = (): void => { clearInterval(timer); timer = window.setInterval(() => move(1), 3800); };
$("#prevBtn").onclick = () => { move(-1); restart(); };
$("#nextBtn").onclick = () => { move(1); restart(); };
sliderEl.addEventListener("mouseenter", () => clearInterval(timer));
sliderEl.addEventListener("mouseleave", restart);
viewport.addEventListener("pointerdown", (e: PointerEvent) => { startX = e.clientX; moved = false; });
viewport.addEventListener("pointerup", (e: PointerEvent) => {
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 50) { moved = true; move(dx < 0 ? 1 : -1); restart(); }
});
addEventListener("resize", layout);
addEventListener("load", layout);
$$(".filter-btn").forEach(btn => btn.onclick = () => {
  $$(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.f;
  slides.forEach(it => it.classList.toggle("hide", f !== "all" && it.dataset.cat !== f));
  idx = 0; layout(); restart();
});
layout(); restart();

// Assist widget
const assist = $("#assist"), assistBtn = $("#assistBtn");
const setAssist = (open: boolean): void => { assist.classList.toggle("open", open); assistBtn.setAttribute("aria-expanded", String(open)); };
assistBtn.onclick = () => setAssist(!assist.classList.contains("open"));
document.addEventListener("click", e => { if (!assist.contains(e.target as Node)) setAssist(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setAssist(false); });

// Lightbox
const lb = $("#lightbox"), lbImg = $<HTMLImageElement>("#lbImg");
$$(".g-item").forEach(it => it.onclick = () => { if (moved) { moved = false; return; } lbImg.src = it.querySelector("img")!.src; lb.classList.add("active"); });
lb.onclick = () => lb.classList.remove("active");

// 3D tilt cards
$$(".tilt").forEach(card => {
  card.addEventListener("mousemove", (e: MouseEvent) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-8px)`;
  });
  card.addEventListener("mouseleave", () => (card.style.transform = ""));
});

// Enquiry form -> manager's inbox via Formspree
// 1) Create a free form at https://formspree.io  2) paste its endpoint below
const FORM_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";
const form = $<HTMLFormElement>("#enquiry"), statusEl = $("#formStatus"), sendBtn = $<HTMLButtonElement>("#sendBtn");
// Event date: only tomorrow onwards (uses local time, not UTC)
const dateInput = $<HTMLInputElement>("#eventDate");
const toLocalISO = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const setMinDate = (): void => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = toLocalISO(tomorrow);
};
setMinDate();
dateInput.addEventListener("focus", setMinDate);

form.addEventListener("submit", async (e: Event) => {
  e.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  if (FORM_ENDPOINT.includes("YOUR_FORM_ID")) {
    statusEl.className = "err"; statusEl.textContent = "Form not connected yet: add your Formspree endpoint in main.ts."; return;
  }
  sendBtn.disabled = true; sendBtn.textContent = "Sending...";
  statusEl.className = ""; statusEl.textContent = "";
  const data = new FormData(form);
  data.append("_subject", "New Hall Booking Inquiry - Suggi Mane");
  try {
    const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("Request failed");
    statusEl.className = "ok"; statusEl.textContent = "Thank you! Your inquiry has been sent. We will contact you shortly.";
    form.reset();
  } catch {
    statusEl.className = "err"; statusEl.textContent = "Sorry, something went wrong. Please call us directly.";
  } finally {
    sendBtn.disabled = false; sendBtn.textContent = "Send Inquiry";
  }
});

// Hero gold particles
const cv = $<HTMLCanvasElement>("#particles"), ctx = cv.getContext("2d")!;
interface P { x: number; y: number; vx: number; vy: number; r: number; a: number }
let ps: P[] = [];
const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
resize(); addEventListener("resize", resize);
for (let i = 0; i < 80; i++) ps.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, vx: (Math.random() - .5) * .5, vy: -Math.random() * .6 - .1, r: Math.random() * 2.5 + 1, a: Math.random() * 6 });
(function loop() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (const p of ps) {
    p.x += p.vx; p.y += p.vy; p.a += 0.03;
    if (p.y < 0) p.y = cv.height; if (p.x < 0) p.x = cv.width; if (p.x > cv.width) p.x = 0;
    ctx.fillStyle = `rgba(212,175,110,${0.5 + 0.5 * Math.sin(p.a)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
  }
  requestAnimationFrame(loop);
})();