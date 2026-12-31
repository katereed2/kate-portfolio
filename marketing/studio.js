"use strict";

const $ = selector => document.querySelector(selector);
const setPressed = (active, selector) => {
  for (const button of document.querySelectorAll(selector)) button.setAttribute("aria-pressed", String(button === active));
};
const node = (tag, content, cls) => {
  const element = document.createElement(tag);
  element.textContent = content;
  if (cls) element.className = cls;
  return element;
};
const turnTin = $("[data-tin-turn]");
const tinFront = $("[data-tin-front]");
const tinBack = $("[data-tin-back]");
tinBack.hidden = true;
turnTin.hidden = false;

const tinViews = $("[data-tin-views]");
function turnPackage() {
  const showRecipe = tinBack.hidden;
  tinFront.hidden = showRecipe;
  tinBack.hidden = !showRecipe;
  turnTin.textContent = showRecipe ? "Turn to the front ↺" : "Turn to the recipe side ↻";
  $("[data-tin-status]").textContent = showRecipe ? "Recipe side shown." : "Front of tin shown.";
}
turnTin.addEventListener("click", turnPackage);
let turnStart;
tinViews.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  turnStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  tinViews.setPointerCapture(event.pointerId);
});
tinViews.addEventListener("pointerup", event => {
  if (turnStart?.id !== event.pointerId) return;
  const xTravel = Math.abs(event.clientX - turnStart.x);
  const yTravel = Math.abs(event.clientY - turnStart.y);
  if (xTravel > 35 && xTravel > yTravel) turnPackage();
  turnStart = null;
});
tinViews.addEventListener("lostpointercapture", () => { turnStart = null; });

const formatSelector = $(".channel-tabs");
const formatButtons = [...formatSelector.querySelectorAll("button")];
const formatGallery = $("[data-channel-gallery]");
formatGallery.classList.add("format-picker");
for (const button of formatButtons) button.addEventListener("click", () => {
  setPressed(button, ".channel-tabs button");
  for (const panel of formatGallery.children) {
    panel.hidden = panel.id !== button.getAttribute("aria-controls");
  }
});
formatButtons[0].click();
formatSelector.hidden = false;

const dialog = $("[data-post-dialog]");
let current, slide = 0, postTrigger;
function renderPost() {
  const art = $("[data-dialog-art]");
  const frame = current[2][slide];
  art.className = "channel-art dialog-channel recipe-frame ig-art carousel-editorial";
  const logo = node("span", "mooda.", "slide-signature");
  const picture = node("div", "", "recipe-image");
  if (typeof frame.image === "string") {
    const image = node("img", "");
    image.src = "mooda-tutorial-poster.jpg";
    image.alt = frame.alt;
    picture.append(image);
  } else if (frame.image !== undefined) {
    const photo = node("div", "", "photo photo-" + frame.image);
    photo.setAttribute("role", "img");
    photo.setAttribute("aria-label", frame.alt);
    picture.append(photo);
  }
  art.replaceChildren(logo);
  if (picture.childElementCount) art.append(picture);
  const copy = node("div", "", "recipe-frame-copy");
  copy.append(node("strong", frame.title), node("span", frame.line));
  art.append(copy);
  art.classList.toggle("has-photo", picture.childElementCount > 0);
  $("#post-title").textContent = current[0];
  $("[data-post-caption]").textContent = current[1];
  $("[data-post-count]").textContent = (slide + 1) + " / " + current[2].length;
  $("[data-dialog-controls]").hidden = current[2].length < 2;
}
function openPost(post, trigger) {
  current = post;
  slide = 0;
  postTrigger = trigger;
  renderPost();
  dialog.showModal();
}
function changeSlide(offset) {
  slide = (slide + offset + current[2].length) % current[2].length;
  renderPost();
}
$("[data-close-post]").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  postTrigger?.focus();
});
$("[data-slide-prev]").addEventListener("click", () => changeSlide(-1));
$("[data-slide-next]").addEventListener("click", () => changeSlide(1));
dialog.addEventListener("keydown", event => {
  if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  changeSlide(event.key === "ArrowRight" ? 1 : -1);
});
let swipe;
dialog.addEventListener("touchstart", event => { swipe = event.touches[0]; }, { passive: true });
dialog.addEventListener("touchend", event => {
  if (!swipe) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - swipe.clientX, dy = end.clientY - swipe.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) changeSlide(dx < 0 ? 1 : -1);
  swipe = null;
}, { passive: true });
const recipeSteps = [
  { title: "Sift", line: "Sift 1 tsp matcha into a bowl.", image: 3, alt: "Matcha powder passing through a fine mesh sieve into a bowl", time: "0:02–0:06", shot: "Overhead close-up of the sieve" },
  { title: "Whisk", line: "Add a little warm water. Whisk until smooth.", image: "whisk", alt: "Bamboo whisk mixing matcha and water in a ceramic bowl", time: "0:06–0:11", shot: "Close-up of the whisk and smooth matcha" },
  { title: "Pour", line: "Pour the matcha over milk and ice.", image: 0, alt: "Green matcha pouring into a glass of milk and ice", time: "0:11–0:15", shot: "Side angle of the pour" }
];
const finishedDrink = { image: 2, alt: "A glass of finished iced matcha", line: "Make iced matcha at home." };
const channelSamples = {
  instagram: ["Your first iced matcha", "Instagram concept carousel · 4:5", [
    { ...finishedDrink, title: "Your first iced matcha.", line: "Swipe to make it →" },
    { title: "What you need", line: "1 tsp matcha, a little warm water, milk, and ice." },
    ...recipeSteps.map(({ time, shot, ...step }) => step)
  ]]
};
for (const button of document.querySelectorAll("[data-channel-open]")) {
  button.addEventListener("click", () => openPost(channelSamples[button.dataset.channelOpen], button));
}

const kitItems = {
  tin: ["The 30 g tin", "A product shot with the recipe on the back."],
  whisk: ["The bamboo whisk", "The tool for the first pour and its close-up."],
  card: ["The first-pour card", "Three steps on the front, a personal note on the back."]
};
const mailer = $("[data-mailer]");
const seal = $("[data-open-kit]");
const reseal = $("[data-reseal]");
const contents = $("#kit-contents");
const kitNote = $("[data-kit-note]");
const initialNote = [...kitNote.children];
const items = [...contents.querySelectorAll("[data-kit-item]")];
seal.hidden = false;

seal.addEventListener("click", () => {
  mailer.classList.add("kit-open");
  seal.setAttribute("aria-expanded", "true");
  seal.hidden = true;
  contents.hidden = false;
  reseal.hidden = false;
  kitNote.replaceChildren(node("p", "Inside the box", "kicker"), node("h3", "Pick something up."));
  items[0].focus({ preventScroll: true });
});
for (const item of items) item.addEventListener("click", () => {
  setPressed(item, "[data-kit-item]");
  const key = item.dataset.kitItem;
  mailer.dataset.item = key;
  const [title, description] = kitItems[key];
  kitNote.replaceChildren(node("p", "Inside the box", "kicker"), node("h3", title), node("p", description));
});
reseal.addEventListener("click", () => {
  mailer.classList.remove("kit-open");
  delete mailer.dataset.item;
  seal.hidden = false;
  seal.setAttribute("aria-expanded", "false");
  contents.hidden = true;
  reseal.hidden = true;
  for (const item of items) item.setAttribute("aria-pressed", "false");
  kitNote.replaceChildren(...initialNote);
  seal.focus({ preventScroll: true });
});

const barStops = $("[data-bar-stops]");
for (const button of barStops.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    setPressed(button, "[data-bar-stops] button");
    for (const stop of document.querySelectorAll(".bar-stop")) {
      stop.hidden = stop.id !== button.getAttribute("aria-controls");
    }
  });
}
barStops.querySelector("button").click();
barStops.hidden = false;
for (const button of document.querySelectorAll("[data-milk]")) {
  button.addEventListener("click", () => {
    setPressed(button, "[data-milk]");
    const dairy = button.dataset.milk === "Classic";
    $("[data-sample-status]").textContent = dairy ? "Classic pour selected · dairy milk + ice." : "Oat pour selected · oat milk + ice.";
  });
}
