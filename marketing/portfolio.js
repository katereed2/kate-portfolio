{
// Each slot lives in its page HTML. Set data-src to a relative media path,
// retain the aspect-ratio class, and update the caption directly in that page.
for (const slot of document.querySelectorAll("[data-media][data-src]")) {
  const { src, media, poster, captions, alt } = slot.dataset;
  if (!src) continue;
  const frame = slot.querySelector(".media-frame");
  if (media === "image" && frame.querySelector("img")) continue;
  const item = document.createElement(media === "video" ? "video" : "img");
  if (media === "video") {
    item.controls = true;
    item.playsInline = true;
    item.preload = "none";
    item.setAttribute("aria-label", alt);
    if (poster) item.poster = poster;
    if (captions) {
      const track = document.createElement("track");
      track.kind = "captions";
      track.label = "English";
      track.srclang = "en";
      track.src = captions;
      item.append(track);
    }
  } else {
    item.alt = alt;
    item.loading = "lazy";
  }
  item.src = src;
  frame.replaceChildren(item);
}

const gallery = document.querySelector("[data-gallery-controls]");
if (gallery) {
  const art = document.querySelector("[data-gallery-art]");
  const prints = [...gallery.querySelectorAll("button")];
  function bringForward(active) {
    art.dataset.front = active.dataset.print;
    for (const print of prints) print.setAttribute("aria-pressed", String(print === active));
  }
  gallery.addEventListener("click", event => {
    const print = event.target.closest("[data-print]");
    if (print) bringForward(print);
  });
  bringForward(prints[0]);
  gallery.hidden = false;
}

const filterBar = document.querySelector("[data-work-filter]");
if (filterBar) {
  const projects = [...document.querySelectorAll("[data-category]")];
  const miniCases = document.querySelector("[data-mini-cases]");
  const supporting = document.querySelector("[data-supporting]");
  const status = document.querySelector("[data-filter-status]");
  const filters = [...filterBar.querySelectorAll("[data-filter]")];
  function showProjects(active) {
    const category = active.dataset.filter;
    for (const project of projects) project.hidden = category !== "all" && project.dataset.category !== category;
    miniCases.hidden = !miniCases.querySelector("[data-category]:not([hidden])");
    supporting.hidden = !supporting.querySelector("[data-category]:not([hidden])");
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === active));
    const count = projects.filter(project => !project.hidden).length;
    status.textContent = category === "all" ? "" : `${count} ${count === 1 ? "project" : "projects"}`;
  }
  filterBar.addEventListener("click", event => {
    const filter = event.target.closest("[data-filter]");
    if (filter) showProjects(filter);
  });
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.hidden && target.matches("[data-category]")) {
      showProjects(filters[0]);
      target.scrollIntoView();
    }
  });
  filterBar.hidden = false;
}

// Keep every example readable when JavaScript is unavailable.
for (const switcher of document.querySelectorAll("[data-switcher]")) {
  const buttons = [...switcher.querySelectorAll("button")];
  function show(active) {
    for (const button of buttons) {
      const selected = button === active;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    }
  }
  switcher.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) show(button);
  });
  switcher.addEventListener("keydown", event => {
    const current = buttons.indexOf(document.activeElement);
    if (current < 0 || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : -1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 :
      (current + offset + buttons.length) % buttons.length;
    show(buttons[next]);
    buttons[next].focus();
  });
  show(buttons[0]);
  switcher.hidden = false;
}

// The illustrated drink is a preview, so no recipe or timing claims are implied.
for (const mixer of document.querySelectorAll("[data-mixer]")) {
  const button = mixer.querySelector("[data-mix-button]");
  const status = mixer.querySelector("[data-mix-status]");
  const steps = [
    { next: "Add ice", message: "Start with a glass." },
    { next: "Add milk", message: "Ice is in." },
    { next: "Pour the matcha", message: "Milk is in. Here comes the good part." },
    { next: "Make another", message: "First pour complete." }
  ];
  let step = 0;
  function render() {
    mixer.dataset.step = String(step);
    button.textContent = steps[step].next;
    status.textContent = steps[step].message;
  }
  button.addEventListener("click", () => {
    step = (step + 1) % steps.length;
    render();
  });
  render();
  button.hidden = false;
}
}
