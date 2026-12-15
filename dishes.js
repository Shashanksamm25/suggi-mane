"use strict";
// Edit your menu here: ["Dish name", "photo path"]. Leave the path out until you have a photo.
const MENU = {

  "Main Menu": {
    "Chicken Main": [["Grand Non-Veg Special Thali", "Dishes/Cthali.jpg"], ["Chicken Curry", "Dishes/CFry.jpg"]],
    "Mutton Main": [["Meat Thali, Soup & Fry", "Dishes/Mthali.jpg"], ["Mutton Keema Balls", "Dishes/Mball.jpg"]],
    "Veg Main": [["Paneer 90 Dry", "Dishes/Paneer.png"], ["Mashroom Paper Dry", "Dishes/Mashroom.jpg"]],
    "Egg Main": [["Egg Curry", "Dishes/Ecurry.jpg"]]

  },
  "Starters": {
    "Chicken Starters": [["Chicken Tandoori", "Dishes/Ctandoori.jpg"], ["Spicy Garlic Chicken", "Dishes/Garlic.png"], ["Lemon Chicken ", "Dishes/Clemon.jpg"]],
    "Mutton Starters": [["Mutton Leg Soup", "Dishes/Mleg.jpg"], ["Mutton Fry", "Dishes/Mrost.jpg"]],
    "Fish Specials": [["Spicy Whole Fish Fry", "Dishes/Fhole.jpg"], ["Fish Tawa Fry", "Dishes/Fish2.jpg"], ["Boneless Fish Fry", "Dishes/Fish3.jpg"]],
    "Egg Starters": [["Egg Masala", "Dishes/EBhurji.jpg"]]
  },
  "Biryani": {
    "Chicken Biryani": [["Special Chicken Pot Biryani", "Dishes/Chole.jpg"]],
    "Mutton Biryani": [["Special Mutton Pot Biryani", "Dishes/Mpot.jpg"]],
    "Country Chicken Biryani": [["Special Country Chicken Pot Biriyani", "Dishes/Country.jpg"]]
  },
  "Accompaniments": {
    "Ragi Balls": [["Karnataka Ragi Mudde Thali", "Dishes/ragi.jpg"]],
    "Roti": [["Roti", "Dishes/Roti.jpg"]], "Rice": [["Steamed Rice", "Dishes/rice.jpg"]], "Dal": [["Dal", "Dishes/dal.jpg"]]
  },
  "Desserts, Creamies & Beverages": {
    "Desserts ": [["Traditional Sweet Paan", "Dishes/betel.jpg"], ["Traditional Sweet Payasa", "Dishes/payasa.jpg"]],
    "Cold Beverages & Creamies": [["Cold Beverages", "Dishes/Jus.jpg"], ["Creamies", "Dishes/ice.jpg"]]
  },
};

(() => {
  const tabs = document.querySelector("#dTabs"), row = document.querySelector("#dRow");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timers = [];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const button = (cls, text, label, fn) => {
    const b = el("button", cls, text);
    b.type = "button"; b.setAttribute("aria-label", label); b.onclick = fn;
    return b;
  };

  function card(title, dishes) {
    const c = el("article", "dcard"), strip = el("div", "dstrip");
    const name = el("p"), dots = el("div", "ddots");
    let i = 0;
    dishes.forEach(([dish, src]) => {
      const s = el("div", "dslide", src ? "" : "Photo coming soon");
      if (src) {
        const img = el("img"); img.src = src; img.alt = dish; img.loading = "lazy";
        s.append(img);
      }
      strip.append(s);
      dots.append(el("i"));
    });
    const show = (n) => {
      i = (n + dishes.length) % dishes.length;
      strip.style.transform = `translateX(${-100 * i}%)`;
      name.textContent = dishes[i][0];
      [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
      plus.hidden = !dishes[i][1];
    };
    const plus = button("dplus", "+", `Enlarge ${title} photo`, () => {
      document.querySelector("#lbImg").src = dishes[i][1];
      document.querySelector("#lightbox").classList.add("active");
    });
    const ask = button("dask", "Ask on WhatsApp", `Ask about ${title}`, () => {
      const msg = `Hello Suggi Mane, I would like to know about ${dishes[i][0]}.`;
      window.open(`https://wa.me/${MANAGER_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
    const info = el("div", "dinfo");
    info.append(el("h3", "", title), name, dots, ask);
    c.append(strip, plus, info);
    if (dishes.length > 1) {
      c.append(button("dnav prev", "‹", "Previous dish", () => show(i - 1)),
        button("dnav next", "›", "Next dish", () => show(i + 1)));
      if (!calm) timers.push(setInterval(() => {
        if (!c.matches(":hover, :focus-within")) show(i + 1);
      }, 3500));
    } else dots.hidden = true;
    show(0);
    return c;
  }

  function open(group, tab) {
    timers.forEach(clearInterval); timers = [];
    [...tabs.children].forEach(t => t.classList.toggle("on", t === tab));
    row.replaceChildren(...Object.entries(MENU[group]).map(([t, d]) => card(t, d)));
    row.scrollLeft = 0;
  }

  Object.keys(MENU).forEach(g => {
    const t = button("", g, g, () => open(g, t));
    tabs.append(t);
  });
  open("Main Menu", tabs.firstChild);
  const scroll = (dir) => row.scrollBy({ left: dir * row.clientWidth * .8, behavior: "smooth" });
  document.querySelector("#dPrev").onclick = () => scroll(-1);
  document.querySelector("#dNext").onclick = () => scroll(1);
})();
