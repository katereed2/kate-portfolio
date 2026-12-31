{
const privatePreview = ["127.0.0.1", "localhost"].includes(location.hostname);
document.documentElement.classList.toggle("private-preview", privatePreview);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function celebrate(target) {
  if (!target || reducedMotion.matches) return;
  const colors = ["#98c36e", "#edc3d7", "#e2d9bd", "#792c3e", "#f2c96e"];
  for (let i = 0; i < 12; i += 1) {
    const chip = document.createElement("span");
    const angle = i * Math.PI / 6;
    const distance = 54 + (i % 4) * 18;
    chip.className = "confetti-chip";
    chip.setAttribute("aria-hidden", "true");
    chip.style.setProperty("--chip-color", colors[i % colors.length]);
    chip.style.setProperty("--dx", Math.round(Math.cos(angle) * distance) + "px");
    chip.style.setProperty("--dy", Math.round(Math.sin(angle) * distance) + "px");
    chip.style.setProperty("--twirl", (i * 43) + "deg");
    target.append(chip);
    chip.addEventListener("animationend", () => chip.remove(), { once: true });
    window.setTimeout(() => chip.remove(), 900);
  }
}

const postcard = document.querySelector("[data-postcard]");
if (postcard) {
  const front = postcard.querySelector("[data-postcard-front]");
  const back = postcard.querySelector("[data-postcard-back]");
  const flip = postcard.querySelector("[data-flip-postcard]");
  flip.addEventListener("click", () => {
    const showBack = back.hidden;
    front.hidden = showBack;
    back.hidden = !showBack;
    flip.setAttribute("aria-pressed", String(showBack));
    flip.textContent = showBack ? "Back to the photo ↶" : "Flip the Polaroid ↻";
    if (!reducedMotion.matches) {
      (showBack ? back : front).animate(
        [{ opacity: .35, transform: "perspective(600px) rotateY(-24deg) scale(.98)" },
         { opacity: 1, transform: "perspective(600px) rotateY(0) scale(1)" }],
        { duration: 360, easing: "cubic-bezier(.2,.7,.22,1)" }
      );
    }
  });
  flip.hidden = false;
}

const sections = document.querySelectorAll(".home .quick-section, .home .quick-matcha, .campaign .mooda-creative");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const appear = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrives");
      appear.unobserve(entry.target);
    }
  }, { threshold: .18 });
  for (const section of sections) appear.observe(section);
}

const drawer = document.querySelector("[data-desk-drawer]");
if (drawer) {
  function openFromLink() {
    if (location.hash === "#desk") drawer.open = true;
  }
  document.querySelector('a[href="#desk"]')?.addEventListener("click", () => {
    drawer.open = true;
  });
  window.addEventListener("hashchange", openFromLink);
  openFromLink();
  const front = drawer.querySelector(".drawer-front");
  const handle = drawer.querySelector(".drawer-handle");
  let drag = null;
  let suppressClick = false;

  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, start: event.clientY, distance: 0, opening: !drawer.open };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    drag.distance = event.clientY - drag.start;
    const movement = drag.opening
      ? Math.max(0, Math.min(80, drag.distance))
      : Math.min(0, Math.max(-55, drag.distance));
    front.style.setProperty("--drawer-travel", movement + "px");
    front.classList.add("drawer-dragging");
  });
  function finishPull(event) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === "pointerup" && Math.abs(drag.distance) > 8) {
      suppressClick = true;
      if (drag.opening && drag.distance >= 30) drawer.open = true;
      if (!drag.opening && drag.distance <= -30) drawer.open = false;
      window.setTimeout(() => { suppressClick = false; }, 0);
    }
    drag = null;
    front.style.removeProperty("--drawer-travel");
    front.classList.remove("drawer-dragging");
  }
  handle.addEventListener("pointerup", finishPull);
  handle.addEventListener("pointercancel", finishPull);
  handle.addEventListener("lostpointercapture", finishPull);
  front.addEventListener("click", event => {
    if (suppressClick) event.preventDefault();
  });

}

// Add files under marketing/media/, then set their path and accessible label here.
const replacements = {
  "good-crisp-feature": { src: "", alt: "" },
  "good-crisp-hook": { src: "", alt: "" },
  "good-crisp-product": { src: "", alt: "" },
  "good-crisp-payoff": { src: "", alt: "" },
  "sponsored-clip": { src: "", alt: "", captions: "" },
  "about-portrait": { src: "", alt: "" }
};
for (const slot of document.querySelectorAll("[data-asset-key]")) {
  const asset = replacements[slot.dataset.assetKey];
  if (!asset?.src) continue;
  const item = document.createElement(slot.dataset.kind === "video" ? "video" : "img");
  if (item.tagName === "VIDEO") {
    item.controls = true;
    item.playsInline = true;
    item.preload = "none";
    item.setAttribute("aria-label", asset.alt);
    if (asset.captions) {
      const track = document.createElement("track");
      track.kind = "captions";
      track.srclang = "en";
      track.label = "English";
      track.src = asset.captions;
      item.append(track);
    }
  } else {
    item.alt = asset.alt;
    item.loading = "lazy";
  }
  item.src = asset.src;
  slot.replaceChildren(item);
  slot.classList.add("has-media");
  slot.closest(".preview-only")?.classList.add("has-media");
  slot.closest(".edit-preview")?.classList.add("has-media");
}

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
  const recipe = document.querySelector("[data-pour-recipe]");
  let openedDirectly = location.hash === "#recipe-payoff";
  function render() {
    mixer.dataset.step = String(step);
    button.textContent = steps[step].next;
    status.textContent = steps[step].message;
    if (recipe) recipe.hidden = step !== steps.length - 1 && (!openedDirectly || recipe.hasAttribute("data-pour-on-complete"));
  }
  button.addEventListener("click", () => {
    step = (step + 1) % steps.length;
    openedDirectly = false;
    render();
    if (step === steps.length - 1) celebrate(mixer.querySelector(".mixer-art"));
  });
  document.addEventListener("click", event => {
    if (!event.target.closest('a[href="#recipe-payoff"]')) return;
    openedDirectly = true;
    render();
  });
  window.addEventListener("hashchange", () => {
    openedDirectly = location.hash === "#recipe-payoff";
    render();
  });
  render();
  button.hidden = false;
}

for (const carousel of document.querySelectorAll("[data-carousel]")) {
  const viewport = carousel.querySelector("[data-carousel-viewport]");
  const slides = [...carousel.querySelectorAll("[data-slide]")];
  const controls = carousel.querySelector("[data-carousel-controls]");
  const count = carousel.querySelector("[data-slide-count]");
  let index = 0;
  let start = null;
  function show(next) {
    index = (next + slides.length) % slides.length;
    for (const [i, slide] of slides.entries()) slide.hidden = i !== index;
    count.textContent = `${index + 1} / ${slides.length}`;
  }
  carousel.querySelector("[data-prev]").addEventListener("click", () => show(index - 1));
  carousel.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
  carousel.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  });
  viewport.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  viewport.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const x = end.clientX - start.clientX;
    const y = end.clientY - start.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) show(index + (x < 0 ? 1 : -1));
    start = null;
  }, { passive: true });
  viewport.addEventListener("touchcancel", () => { start = null; }, { passive: true });
  show(0);
  controls.hidden = false;
}
}
