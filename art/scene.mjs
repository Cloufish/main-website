// The scene at the top of the page: fishing for a cloud, with a network cable, from the top of the rack.
// Taken from scripts/render.mjs in Cloufish/Cloufish, which draws the same scene for the profile README.
import { MOUTH, TAIL_PIVOT, cloudfish, puff } from './cloud.mjs';

const r1 = (n) => Math.round(n * 10) / 10;

// ---------- colors ----------
const COLORS = {
  light: { ink: '#14323e', text: '#3b535e', soft: '#5f7782', rule: '#cddade', body: '#eef5f6', fin: '#cfe0e4', page: '#ffffff', koi: '#e4572e', koiDeep: '#b93f1a' },
  dark: { ink: '#dcebef', text: '#a9bdc5', soft: '#8499a2', rule: '#2c3f48', body: '#15262d', fin: '#24404a', page: '#0d1117', koi: '#ff7d52', koiDeep: '#ff9b78' },
};
const paint = (c) =>
  `.ink{fill:${c.ink}}.text{fill:${c.text}}.soft{fill:${c.soft}}.link{fill:${c.koiDeep}}` +
  `.cloud,.line,.body,.fin,.white{stroke:${c.ink}}.hatch{stroke:${c.ink}}.rule{stroke:${c.rule}}` +
  `.body{fill:${c.body}}.fin{fill:${c.fin}}.white{fill:${c.page}}.paper{stroke:${c.page}}` +
  `.accent{stroke:${c.koi}}.koi{fill:${c.koi}}.chip{stroke:${c.rule}}` +
  `.orange .body,.orange .fin{fill:${c.koi}}`;
const SHARED =
  '.cloud,.line,.hatch,.accent,.paper,.rule,.chip{fill:none;stroke-linecap:round;stroke-linejoin:round}.body,.fin,.white{stroke-linejoin:round}' +
  '.hatch{opacity:.75}';
const move = (x, y, body, s = 1) => `<g transform="translate(${r1(x)} ${r1(y)})${s === 1 ? '' : ` scale(${s})`}">${body}</g>`;
const engraved = (mode, make) => make(mode === 'dark'); // the thick lines move to the lit side at night

const RACK = { x: 214, y: 238, w: 88, h: 112 };
const GROUND = RACK.y + RACK.h;
const TIP = [112, 197]; // of the rod
const FISH = { x: 0, y: 6 };
const RISE = 5; // how far the cloud drifts up and down

function rack() {
  const { x, y, w, h } = RACK;
  const left = x + 8, wide = w - 16;
  let lines = '', ports = '', leds = '';
  const unit = (top, tall) => (lines += `M${left} ${top}h${wide}v${tall}h-${wide}z`);
  const led = (cx, cy, n) => (leds += `<circle class="${n % 3 === 0 ? 'koi' : 'ink'} led" style="animation-delay:-${(n * 0.77) % 4}s" cx="${cx}" cy="${cy}" r="1.5"/>`);
  unit(y + 8, 13);
  for (let i = 0; i < 9; i++) ports += `M${left + 5 + i * 6.3} ${y + 12.5}h3.4v4h-3.4z`;
  unit(y + 24, 13);
  for (let i = 0; i < 6; i++) ports += `M${left + 5 + i * 6.3} ${y + 28.5}h3.4v4h-3.4z`;
  for (let i = 0; i < 4; i++) led(left + 48 + i * 5.4, y + 30.5, i);
  for (let s = 0; s < 3; s++) {
    const top = y + 40 + s * 17;
    unit(top, 14);
    lines += `M${left + 6} ${top + 4.5}h34M${left + 6} ${top + 9.5}h34`;
    led(left + 52, top + 7, s * 2 + 4);
    led(left + 58, top + 7, s * 2 + 5);
    led(left + 64, top + 7, s * 2 + 9);
  }
  unit(y + 91, 14);
  lines += `M${left + 48} ${y + 95}v6M${left + 53} ${y + 95}v6M${left + 58} ${y + 95}v6M${left + 63} ${y + 95}v6M${left + 7} ${y + 98}h26`;
  return `<rect class="body" stroke-width="2.2" x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5"/><path class="line" stroke-width="1.1" d="${lines}"/><path class="ink" d="${ports}"/>${leds}`;
}

function angler() {
  // Sits on the rack's left corner, facing left.
  const [x, y] = [RACK.x + 12, RACK.y];
  const reel = [x - 17, y - 21];
  return (
    `<path class="line" stroke-width="2" d="M${x - 6} ${y - 14}L${reel[0]} ${reel[1]}Q${TIP[0] + 46} ${TIP[1] + 12} ${TIP[0]} ${TIP[1]}"/>` +
    move(x, y,
      '<path class="line" stroke-width="6.4" d="M9-5L-11-4.5L-13 17"/><path class="line" stroke-width="6.4" d="M9-5L-6-4L-5 19"/>' +
      '<path class="line" stroke-width="4.6" d="M-13.5 19L-19.5 19.6M-5 21L-11.5 22.4"/>' +
      '<path class="ink" d="M4-34C10-38.5 18-36 19.5-29C21.500-20 21-8 18.5-1.4L3-1.4C1.500-10 1-27 4-34Z"/>' +
      '<path class="line" stroke-width="5" d="M10.500-29.5L-2-19.5L-15-21.4"/>' +
      '<path class="line" stroke-width="5" d="M10.5-39L11.5-32"/><circle class="ink" cx="8.4" cy="-43.6" r="7.4"/>' +
      '<path class="ink" d="M.8-45.4C.4-54.6 15.6-55.6 16-44.6L.6-44.4-6-43.4C-7.6-43.4-7.4-45.4-6-45.6Z"/>') +
    `<circle class="koi" cx="${reel[0] + 5}" cy="${reel[1] + 7.5}" r="4.4"/>`
  );
}

function scene(mode) {
  const mouth = [FISH.x + MOUTH[0], FISH.y + MOUTH[1]];
  const [tx, ty] = TIP;
  const port = [RACK.x + 21, RACK.y + 30.5];
  const reel = [RACK.x + 0, RACK.y - 13];
  const cable = `M${tx} ${ty}C${tx - 34} ${ty + 26} ${mouth[0] + 14} ${ty + 22} ${mouth[0] - 1} ${mouth[1] + 13}`;
  let ground = '';
  for (const [dy, a, b] of [[7, 196, 330], [13, 206, 318], [19, 220, 306], [25, 236, 290]]) ground += `M${a} ${GROUND + dy}H${b}`;
  return (
    engraved(mode, (glow) => move(330, 206, puff({ glow, w: 78, seed: 5 })) + move(18, 262, puff({ glow, w: 104, seed: 12 }))) +
    // The cable stretches from the rod's tip while its other end rises and falls with the fish.
    `<g class="cable"><path class="accent" stroke-width="2.4" d="${cable}"/></g>` +
    `<g class="drift">${move(FISH.x, FISH.y, engraved(mode, (glow) => cloudfish({ glow })))}` +
    `<g transform="translate(${mouth[0]} ${mouth[1] + 6}) rotate(-12)"><path class="koi" d="M-4-7h8v11l-1.6 4h-4.8L-4 4z"/><path class="paper" stroke-width="1" d="M-2-5v3.500M0-5v3.500M2-5v3.500"/></g></g>` +
    rack() +
    `<path class="accent" stroke-width="2.2" d="M${port[0]} ${port[1]}C${port[0] - 6} ${port[1] + 30} ${RACK.x - 26} ${port[1] + 26} ${RACK.x - 22} ${RACK.y + 6}S${reel[0] - 8} ${reel[1] + 8} ${reel[0]} ${reel[1]}"/>` +
    angler() +
    `<path class="rule" stroke-width="1.5" d="${ground}"/>`
  );
}
const SCENE_CSS = (() => {
  // Both ends of the cable stay attached: the fish moves by RISE, and the cable stretches to match.
  const drop = FISH.y + MOUTH[1] + 13 - TIP[1];
  return (
    `.drift{animation:drift 9s ease-in-out infinite alternate}.cable{transform-origin:${TIP[0]}px ${TIP[1]}px;animation:stretch 9s ease-in-out infinite alternate}` +
    `.tail{transform-origin:${TAIL_PIVOT[0]}px ${TAIL_PIVOT[1]}px;animation:swing 4.5s ease-in-out infinite alternate}.led{animation:blink 4s steps(1) infinite}` +
    `@keyframes drift{to{transform:translateY(${-RISE}px)}}@keyframes stretch{to{transform:scaleY(${((drop - RISE) / drop).toFixed(4)})}}` +
    '@keyframes swing{from{transform:skewY(-3deg) scaleX(1)}to{transform:skewY(4deg) scaleX(.95)}}@keyframes blink{0%,62%{opacity:1}64%,70%{opacity:.2}72%{opacity:1}86%{opacity:.2}90%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.drift,.cable,.tail,.led{animation:none}}'
  );
})();

/** The scene as a picture of its own. `mode` is light or dark. The ground lies at 350 of 384. */
export const sceneSvg = (mode) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -12 420 396"><style>${SHARED}${paint(COLORS[mode])}${SCENE_CSS}</style>${scene(mode)}</svg>`;
