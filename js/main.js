const all = (selector) => document.querySelectorAll(selector);
const setText = (selector, value) => all(selector).forEach((el) => (el.textContent = value));

// Business details from config.js
setText("[data-company]", SITE.company);
setText("[data-address]", SITE.address);
setText("[data-hours]", SITE.hours);
setText("[data-year]", new Date().getFullYear());
all("[data-tel]").forEach((el) => {
  el.textContent = SITE.phone;
  if (SITE.whatsapp) el.href = `tel:+${SITE.whatsapp}`;
});
if (SITE.whatsapp) {
  all("[data-wa]").forEach((el) => {
    el.href = `https://wa.me/${SITE.whatsapp}`;
    el.target = "_blank";
    el.rel = "noopener";
  });
}

// Mobile menu
const menuButton = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});

// House plan: show the selected pest
all("[data-zone]").forEach((button) => {
  button.addEventListener("click", () => {
    const zone = button.dataset.zone;
    all("[data-zone]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.zone === zone));
    all("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== zone));
  });
});

// Booking form opens WhatsApp with the message filled in
const form = document.getElementById("booking");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.getElementById("form-note");
    if (!SITE.whatsapp) {
      note.textContent = "Online booking is not set up yet. Please call or email us.";
      return;
    }
    const data = new FormData(form);
    const message = [
      "Inspection request",
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      `Area: ${data.get("area")}`,
      `Service: ${data.get("service")}`,
      `Details: ${data.get("details")}`,
    ].join("\n");
    window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    note.textContent = "WhatsApp is opening with your request.";
  });
}

// Motion is skipped for people who ask their device to reduce it
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Night inspection: the torch follows the pointer across the house plan
const plan = document.querySelector(".house");
if (plan) {
  const lamps = all("#lamp, #glow");
  const aim = (x, y) => lamps.forEach((lamp) => {
    lamp.setAttribute("cx", x);
    lamp.setAttribute("cy", y);
  });
  const follow = (event) => {
    const box = plan.getBoundingClientRect();
    aim(((event.clientX - box.left) / box.width) * 600, ((event.clientY - box.top) / box.height) * 360);
  };
  plan.addEventListener("pointermove", follow);
  plan.addEventListener("pointerdown", follow);
  all(".spot, .tabs button").forEach((button) => {
    button.addEventListener("click", () => {
      const spot = document.querySelector(`.spot[data-zone="${button.dataset.zone}"]`);
      aim(parseFloat(spot.style.left) * 6, parseFloat(spot.style.top) * 3.6);
    });
  });
}

// Sections rise into view once
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  all(".split > *, .trio a, .steps li, .faq details").forEach((el, index) => {
    el.classList.add("rise");
    el.style.transitionDelay = `${(index % 4) * 90}ms`;
    watcher.observe(el);
  });
}

// Service cards lean towards the mouse
if (!calm) {
  all(".trio a").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transitionDelay = "0ms";
      card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}
