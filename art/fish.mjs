// The fish: one drawing function, and a portrait for each homelab project. They all swim left.
const r1 = (n) => Math.round(n * 10) / 10;

const MID = 24;

const line = (d, w = 1.2, cls = 'line') => `<path class="${cls}" stroke-width="${w}" d="${d}"/>`;

/** A smooth closed outline through points. */
const smooth = (pts) => {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts.at(-1), pts[0]);
  return `M${start.map(r1).join(' ')}${pts.map((p, i) => `Q${p.map(r1).join(' ')} ${mid(p, pts[(i + 1) % pts.length]).map(r1).join(' ')}`).join('')}Z`;
};

const TAILS = {
  fork: (x, w, s) => `M${x} ${MID - w}Q${x + 7 * s} ${MID - 5} ${x + 18 * s} ${MID - 13 * s}Q${x + 11 * s} ${MID} ${x + 18 * s} ${MID + 13 * s}Q${x + 7 * s} ${MID + 5} ${x} ${MID + w}Z`,
  fan: (x, w, s) => `M${x} ${MID - w}L${x + 13 * s} ${MID - 11 * s}Q${x + 19 * s} ${MID} ${x + 13 * s} ${MID + 11 * s}L${x} ${MID + w}Z`,
};

/** A fish from numbers: length, half height, where it is deepest, tail, fins and markings. */
function draw({ from = 8, to = 70, half = 13, front = 0.7, neck = 2.6, tail = 'fork', tailSize = 1, fin = 'sail', marks = 'scales', eye = 2.6 }) {
  const long = to - from;
  const h = (x) => {
    const t = Math.min(1, Math.max(0, (x - from) / long));
    const body = half * Math.sin(Math.PI * t ** front) ** 0.72;
    return t > 0.5 ? Math.max(body, neck) : body;
  };
  const at = (t) => from + long * t;
  const xs = Array.from({ length: 13 }, (_, i) => at((i / 12) ** 1.25));
  const outline = smooth([...xs.map((x) => [x, MID - h(x)]), ...xs.slice(1).reverse().map((x) => [x, MID + h(x)])]);

  const top = (t, up = 0) => `${r1(at(t))} ${r1(MID - h(at(t)) - up)}`;
  const low = (t, down = 0) => `${r1(at(t))} ${r1(MID + h(at(t)) + down)}`;
  const dorsal = {
    sail: `M${top(0.28)}Q${top(0.36, 7)} ${top(0.52, 8)}Q${top(0.52, 3)} ${top(0.66)}`,
    low: `M${top(0.46)}Q${top(0.54, 5)} ${top(0.66, 4)}L${top(0.68)}`,
    none: '',
  }[fin];
  const under = `M${low(0.56)}Q${low(0.62, 5)} ${low(0.74, 5)}L${low(0.75)}`;

  // Shade below the middle, in level lines like the big cloud.
  let shade = '';
  for (let y = 0.3; y < 0.95; y += 2.3 / half) {
    const inside = xs.length && Array.from({ length: 60 }, (_, i) => at(i / 59)).filter((x) => h(x) > y * half + 0.9);
    if (inside.length < 6) continue;
    const start = inside[0] + (0.95 - y) * 9 + 3;
    if (inside.at(-1) - start > 4) shade += `M${r1(start)} ${r1(MID + y * half)}H${r1(inside.at(-1) - 0.5)}`;
  }
  let pattern = '';
  if (marks === 'scales') for (const [t, v] of [[0.4, -0.45], [0.4, 0.02], [0.49, -0.7], [0.49, -0.22], [0.58, -0.46], [0.58, 0.02], [0.67, -0.6], [0.67, -0.2], [0.76, -0.35]]) pattern += line(`M${r1(at(t))} ${r1(MID + v * h(at(t)) - 2.4)}q3.4 2.4 0 4.8`, 1);
  if (marks === 'band') pattern += `<path class="ink" d="M${r1(at(0.4))} ${r1(MID - h(at(0.4)) + 0.4)}L${r1(at(0.52))} ${r1(MID - h(at(0.52)) + 0.4)}Q${r1(at(0.5))} ${MID} ${r1(at(0.52))} ${r1(MID + h(at(0.52)) - 0.4)}L${r1(at(0.4))} ${r1(MID + h(at(0.4)) - 0.4)}Q${r1(at(0.37))} ${MID} ${r1(at(0.4))} ${r1(MID - h(at(0.4)) + 0.4)}Z"/>`;
  if (marks === 'line') pattern += line(`M${r1(at(0.34))} ${MID - 2}Q${r1(at(0.6))} ${MID - 4.5} ${r1(at(1))} ${MID}`, 1.8);

  const eyeX = at(0.17), eyeY = MID - half * 0.22;
  return (
    `<path class="fin" stroke-width="1.2" d="${dorsal}${under}"/><path class="fin" stroke-width="1.2" d="${TAILS[tail](r1(to - 1), neck, tailSize)}"/>` +
    `<path class="body" stroke-width="1.4" d="${outline}"/>` +
    line(shade, 0.8, 'hatch') + pattern +
    line(`M${r1(at(0.31))} ${r1(MID - h(at(0.31)) * 0.62)}q3.4 ${r1(h(at(0.31)) * 0.6)} 0 ${r1(h(at(0.31)) * 1.2)}`, 1.1) +
    `<circle class="white" stroke-width="1.1" cx="${r1(eyeX)}" cy="${r1(eyeY)}" r="${eye}"/><circle class="ink" cx="${r1(eyeX - 0.4)}" cy="${r1(eyeY)}" r="${r1(eye * 0.48)}"/>` +
    line(`M${r1(from + 0.6)} ${MID + 2.6}q3.4 1.6 5.6 0`, 1.1)
  );
}

/** A small one, for the end of the page. */
export const little = () => `<g transform="translate(24 11) scale(.54)">${draw({ from: 8, to: 66, half: 13, tail: 'fan', fin: 'low', marks: 'line', eye: 4.4 })}</g>`;

// ---------- the projects' fish, 112 × 72 ----------
const swimmer = (options, x = 8, y = 12, s = 1.02) => `<g transform="translate(${x} ${y}) scale(${s})">${draw(options)}</g>`;

export const PORTRAITS = {
  /** At the ship's wheel, since that is what kubernetes means: a helmsman. */
  helm: () => {
    let spokes = '', knobs = '';
    for (let a = 22.5; a < 360; a += 45) {
      const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      spokes += `M${r1(56 + c * 8)} ${r1(36 + s * 8)}L${r1(56 + c * 31)} ${r1(36 + s * 31)}`;
      knobs += `<circle class="koi" cx="${r1(56 + c * 32)}" cy="${r1(36 + s * 32)}" r="2.5"/>`;
    }
    return line(spokes, 2.2, 'accent') + knobs + '<circle class="accent" stroke-width="3" cx="56" cy="36" r="22"/>' + swimmer({ from: 10, to: 72, half: 11, tail: 'fork', fin: 'sail', marks: 'scales' }, 9, 12);
  },
  /** On a building site. */
  hardhat: () => swimmer({ from: 8, to: 70, half: 14, front: 0.62, tail: 'fan', fin: 'low', marks: 'band' }, 8, 14) +
    '<path class="koi" d="M17 26.4C17 11 41 8.4 44.6 21.6L47.6 21.4Q49 23 47 24L17.6 29.6Q13 30 14 27.2Z"/><path class="line" stroke-width="1.3" d="M29.6 12.6l1.4 8.6"/>',
  /** Carries its containers on its back, like Docker's whale. */
  crates: () => {
    let boxes = '', ribs = '';
    for (const [x, y] of [[25, 24], [38, 24], [51, 24], [31.5, 14.5], [44.5, 14.5]]) {
      boxes += `<path class="body" stroke-width="1.5" d="M${x} ${y}h13v9.5h-13z"/>`;
      ribs += `M${x + 3.8} ${y + 2.4}v4.7M${x + 6.5} ${y + 2.4}v4.7M${x + 9.2} ${y + 2.4}v4.7`;
    }
    return boxes + line(ribs, 1.4, 'accent') + swimmer({ from: 6, to: 76, half: 13.5, front: 0.6, tail: 'fork', fin: 'none', marks: 'line' }, 6, 21);
  },
  /** What the hard way leaves of you. */
  bones: () => {
    let ribs = '';
    for (let i = 0; i < 8; i++) {
      const x = 41 + i * 5.6, r = 14 - i * 1.35;
      ribs += `M${r1(x)} 36q3 ${r1(-r * 0.6)} ${r1(-0.6)} ${r1(-r)}M${r1(x)} 36q3 ${r1(r * 0.6)} ${r1(-0.6)} ${r1(r)}`;
    }
    return line(`M34 36H90`, 2.4) + line(ribs, 1.7) + '<path class="body" stroke-width="1.5" d="M35 22.6Q15 23.4 8 37.4L18 38.6 11.6 42.6Q22 50 35 49.4Q30.6 36 35 22.6Z"/>' +
      line('M20 30l5 5M25 30l-5 5', 1.8, 'accent') + `<path class="fin" stroke-width="1.4" d="M88 36L103 23Q98 36 103 49Z"/>` + line('M91 36h7M94 33l6-5M94 39l6 5', 1);
  },
};
