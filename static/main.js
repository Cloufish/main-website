// The page works without this file. It opens pictures large and plays the clip.

// Pictures open large. Previous and Next stay within the same app.
const viewer = document.querySelector(".viewer");
const large = viewer.querySelector("img");
const [previous, next] = viewer.querySelectorAll("[data-step]");
let album = [];
let at = 0;

function show(index) {
  at = index;
  const link = album[at];
  const small = link.querySelector("img");
  large.src = small.currentSrc || link.href;
  large.alt = small.alt;
  viewer.querySelector("figcaption").textContent = link.closest("figure").querySelector("figcaption").textContent;
  previous.disabled = at === 0;
  next.disabled = at === album.length - 1;
}
const step = (by) => album[at + by] && show(at + by);

for (const app of document.querySelectorAll(".app")) {
  const links = [...app.querySelectorAll(".open")];
  links.forEach((link, i) =>
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      album = links;
      show(i);
      viewer.showModal();
    })
  );
}
viewer.addEventListener("click", ({ target }) => {
  if (target.dataset.step) step(Number(target.dataset.step));
  else if (target !== large) viewer.close();
});
viewer.addEventListener("keydown", ({ key }) => {
  if (key === "ArrowLeft") step(-1);
  if (key === "ArrowRight") step(1);
});
viewer.addEventListener("close", () => album[at]?.focus());

// The clip plays while it is on screen, until you pause it
for (const player of document.querySelectorAll(".player")) {
  const clip = player.querySelector("video");
  const button = player.querySelector("button");
  let wanted = true;
  button.hidden = false;
  const label = () => (button.textContent = clip.paused ? "Play" : "Pause");
  const play = () => clip.play().catch(label);
  clip.addEventListener("play", label);
  clip.addEventListener("pause", label);
  button.addEventListener("click", () => {
    wanted = clip.paused;
    wanted ? play() : clip.pause();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) clip.pause();
    else if (wanted) play();
  }, { threshold: 0.4 }).observe(clip);
}
