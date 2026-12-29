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
all("[data-mail]").forEach((el) => {
  el.textContent = SITE.email;
  el.href = `mailto:${SITE.email}`;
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
