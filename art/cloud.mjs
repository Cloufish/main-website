// The cloud that looks like a fish, drawn the way an engraver would: level lines that swell in the
// shadows (on a light page) or in the moonlight (on a dark one).
const JOINT = 300; // the tail swings from here
const EYE = [58, 92, 9];
const LIGHT = [-0.44, -0.74, 0.51];

export const MOUTH = [16, 116];
export const TAIL_PIVOT = [JOINT, 102];

// Under the puffs lies a plain fish: [x, middle, half height] along its length.
const SPINE = [[10, 108, 0], [16, 108, 10], [30, 105, 22], [54, 101, 36], [90, 98, 49], [130, 97, 54], [170, 98, 51], [210, 100, 41], [250, 102, 28], [280, 102, 18], [300, 102, 14], [318, 102, 11], [330, 102, 0]];
// Puffs along the outline: [x, y, radius]. Back and fin, then belly, then the side fin.
const EDGE = [
  [70, 68, 17], [88, 56, 19], [106, 44, 20], [124, 30, 21], [146, 19, 20], [168, 20, 18], [184, 33, 19], [202, 46, 18], [220, 59, 16], [238, 70, 13], [256, 79, 11], [274, 86, 9],
  [60, 128, 13], [78, 137, 15], [98, 145, 16], [120, 150, 17], [144, 151, 17], [167, 147, 16], [188, 141, 15], [208, 133, 13], [228, 125, 11], [248, 119, 9], [268, 115, 8],
];
const FIN = [[134, 112, 17, 36], [150, 120, 18, 34], [168, 129, 16, 27], [183, 137, 12, 18], [194, 142, 8, 10]];
const TAIL = [
  [300, 102, 14], [314, 95, 15], [328, 84, 17], [344, 69, 19], [360, 53, 18], [374, 38, 15], [386, 25, 10], [352, 80, 11], [368, 66, 10],
  [314, 109, 14], [328, 119, 16], [344, 132, 17], [359, 145, 15], [371, 156, 11], [380, 165, 7], [350, 118, 10], [364, 131, 9],
];

const between = (x) => {
  for (let i = 1; i < SPINE.length; i++) {
    const [a, b] = [SPINE[i - 1], SPINE[i]];
    if (x < a[0] || x > b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]);
    const s = t * t * (3 - 2 * t);
    return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * (i === 1 ? Math.sqrt(t) : s)];
  }
  return [102, 0];
};
const flank = (x, y) => {
  const [middle, half] = between(x);
  const left = half * half - (y - middle) ** 2;
  return left > 0 ? Math.sqrt(left) * 0.92 : -1;
};

// Small puffs all over the flank, in loose rows, always in the same places.
const FLANK = (() => {
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 13; col++) {
      const x = 46 + col * 20 + (row % 2) * 10 + (random() - 0.5) * 11;
      const y = 52 + row * 15 + (random() - 0.5) * 9;
      const z = flank(x, y);
      if (z < 8 || Math.hypot(x - EYE[0], y - EYE[1]) < 24 || x < 50) continue;
      const r = 9 + random() * 7 + z * 0.1;
      out.push([x, y, r, z - r * 0.62]);
    }
  }
  return out;
})();
const raised = (puffs, lift) => puffs.map(([x, y, r]) => [x, y, r, lift]);
const BODY = [...FLANK, ...raised(EDGE, 0), ...FIN];
const TAIL_PUFFS = raised(TAIL, 0);

const heightOf = (puffs, x, y, fish) => {
  let best = fish ? flank(x, y) : -1;
  for (const [px, py, r, lift] of puffs) {
    const left = r * r - (x - px) ** 2 - (y - py) ** 2;
    if (left > 0) best = Math.max(best, Math.sqrt(left) + lift);
  }
  return best;
};

function surface(puffs, x, y, fish) {
  const z = heightOf(puffs, x, y, fish);
  if (z < 0) return null;
  const e = 0.8;
  const side = (dx, dy) => Math.max(0, heightOf(puffs, x + dx, y + dy, fish));
  const n = [side(-e, 0) - side(e, 0), side(0, -e) - side(0, e), 2 * e];
  const long = Math.hypot(...n);
  return { z, normal: n.map((v) => v / long) };
}

/** Level lines through the puffs, grouped by thickness. `glow` thickens the lit side instead of the shaded one. */
function engrave(puffs, { from, to, glow, fish = false, base = 190, gap = 2.6, step = 2.5 }) {
  const WIDTHS = glow ? [0.45, 0.8, 1.2, 1.6, 2] : [0.45, 0.8, 1.2, 1.55, 1.9];
  const paths = WIDTHS.map(() => '');
  for (let y = -4; y < base; y += gap) {
    let level = -1, at = null;
    for (let x = from; x <= to; x += step) {
      const s = surface(puffs, x, y, fish);
      const inEye = Math.hypot(x - EYE[0], y - EYE[1]) < EYE[2] + 2.5;
      let next = -1;
      if (s && !inEye) {
        const lit = Math.max(0, s.normal[0] * LIGHT[0] + s.normal[1] * LIGHT[1] + s.normal[2] * LIGHT[2]);
        const edge = s.normal[2] < 0.45 ? 0.12 : 0; // never lose the outline
        const tone = Math.max(edge, glow ? lit * 0.98 - (y - 90) / 600 : 0.98 - lit * 1.12 + (y - 95) / 380);
        next = tone < 0.1 ? (glow ? 0 : -1) : Math.min(WIDTHS.length - 1, Math.floor(tone * WIDTHS.length));
      }
      // Each line rides over the puffs, so the cloud looks round.
      const point = s && [Math.round(x * 10), Math.round((y - Math.min(s.z, 56) * 0.12) * 10)];
      if (next !== level) {
        if (level >= 0 && point && at) paths[level] += `l${point[0] - at[0]} ${point[1] - at[1]}`;
        if (next >= 0) paths[next] += `M${point[0]} ${point[1]}`;
      } else if (level >= 0) {
        paths[level] += `l${point[0] - at[0]} ${point[1] - at[1]}`;
      }
      level = next;
      at = point;
    }
  }
  return paths.map((d, i) => (d ? `<path stroke-width="${WIDTHS[i] * 10}" d="${d}"/>` : '')).join('');
}

/** An ordinary cloud for company: flat below, heaped above, `w` wide with its base at y = 40. */
export function puff({ glow, w = 90, seed = 3 }) {
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const puffs = [];
  for (let x = 9; x < w - 8; x += 9) {
    const t = x / w;
    const h = 7 + Math.sin(Math.PI * t) * 17 * (0.75 + random() * 0.5);
    puffs.push([x, 42 - h * 0.55, h * 0.78, 0]);
  }
  return `<g class="cloud" transform="scale(.1)">${engrave(puffs, { from: 0, to: w, glow, base: 41 })}</g>`;
}

/** The whole cloud on a 400 × 190 field. Classes: .cloud strokes, .tail swings, .eye. */
export function cloudfish({ glow }) {
  const [ex, ey, er] = EYE;
  return (
    `<g class="cloud" transform="scale(.1)">${engrave(BODY, { from: 10, to: JOINT, glow, fish: true })}</g>` +
    `<g class="tail"><g class="cloud" transform="scale(.1)">${engrave(TAIL_PUFFS, { from: JOINT, to: 400, glow })}</g></g>` +
    `<circle class="line" cx="${ex}" cy="${ey - 4}" r="${er}" stroke-width="1.6"/><circle class="ink" cx="${ex - 1.8}" cy="${ey - 3.6}" r="4.4"/>` +
    `<path class="line" stroke-width="1.8" d="M${MOUTH[0] - 3} ${MOUTH[1] - 5}q12 5 25-1"/>`
  );
}
