"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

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
    if (e.isIntersecting) {
        e.target.classList.add("active");
        const el = e.target;
        setTimeout(() => (el.style.transitionDelay = "0s"), 1500);
        io.unobserve(e.target);
    }
}), { threshold: 0.15 });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 0.12}s`; io.observe(el); });

// Counters (safe even if the stats section is removed)
let counted = false;
const statsEl = $("#stats");
const statsObserver = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || counted) return;
    counted = true;
    $$(".counter").forEach(c => {
        const target = Number(c.dataset.t);
        let n = 0;
        const tick = () => {
            n += Math.max(1, target / 60);
            c.textContent = String(Math.min(target, Math.ceil(n)));
            if (n < target) requestAnimationFrame(tick);
        };
        tick();
    });
}, { threshold: 0.5 });
if (statsEl) statsObserver.observe(statsEl);

// Assist widget (only runs if it exists in the HTML)
const assist = $("#assist"), assistBtn = $("#assistBtn");
if (assist && assistBtn) {
    const setAssist = (open) => {
        assist.classList.toggle("open", open);
        assistBtn.setAttribute("aria-expanded", String(open));
    };
    assistBtn.onclick = () => setAssist(!assist.classList.contains("open"));
    document.addEventListener("click", e => { if (!assist.contains(e.target)) setAssist(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setAssist(false); });
}

// Lightbox
const lb = $("#lightbox"), lbImg = $("#lbImg");
lb.onclick = () => lb.classList.remove("active");

// 3D tilt cards
$$(".tilt").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-8px)`;
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
});

// ---------------------------------------------------------------
// Enquiry form -> manager's WhatsApp
// Number format: country code + number, digits only
// ---------------------------------------------------------------
const MANAGER_WHATSAPP = "919448654164";

const form = $("#enquiry"), statusEl = $("#formStatus");
const dateInput = $("#eventDate");

// Event date: bookings start from TODAY (local time, not UTC)
const toLocalISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayISO = () => toLocalISO(new Date());
const setMinDate = () => { dateInput.min = todayISO(); };
setMinDate();
dateInput.addEventListener("focus", setMinDate);

function showStatus(type, msg) {
    statusEl.className = type;
    statusEl.textContent = msg;
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    setMinDate();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    // Extra guard in case a past/today date was typed manually
    if (dateInput.value < todayISO()) {
        showStatus("err", "Please choose an event date from today onwards.");
        dateInput.focus();
        return;
    }

    const data = new FormData(form);
    const get = (key) => String(data.get(key) ?? "").trim();
    if (get("_gotcha")) return; // spam bot
    if (!get("name") || !get("message")) {
        showStatus("err", "Please enter your name and event details.");
        return;
    }

    const lines = [
        "*New Hall Booking Inquiry - Suggi Mane*",
        "",
        `*Name:* ${get("name")}`,
        `*Phone:* ${get("phone")}`,
        get("email") ? `*Email:* ${get("email")}` : null,
        `*Event Date:* ${get("event_date").split("-").reverse().join("-")}`,
        `*Details:* ${get("message")}`
    ].filter(line => line !== null);

    const url = `https://wa.me/${MANAGER_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
    showStatus("ok", "Opening WhatsApp... please tap Send to complete your inquiry.");

    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url; // popup blocked
});

// Hero gold particles (only runs if the canvas exists)
const cv = $("#particles");
if (cv) {
    const ctx = cv.getContext("2d");
    const ps = [];
    const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
    resize();
    addEventListener("resize", resize);
    for (let i = 0; i < 80; i++) {
        ps.push({
            x: Math.random() * cv.width, y: Math.random() * cv.height,
            vx: (Math.random() - .5) * .5, vy: -Math.random() * .6 - .1,
            r: Math.random() * 2.5 + 1, a: Math.random() * 6
        });
    }
    (function loop() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (const p of ps) {
            p.x += p.vx;
            p.y += p.vy;
            p.a += 0.03;
            if (p.y < 0) p.y = cv.height;
            if (p.x < 0) p.x = cv.width;
            if (p.x > cv.width) p.x = 0;
            ctx.fillStyle = `rgba(212,175,110,${0.5 + 0.5 * Math.sin(p.a)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 6.283);
            ctx.fill();
        }
        requestAnimationFrame(loop);
    })();
}