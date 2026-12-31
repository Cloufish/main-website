// Builds the site into dist/ from data/, content.ts, art/ and static/. Usage: deno task build

import { PORTRAITS } from "./art/fish.mjs";
import { sceneSvg } from "./art/scene.mjs";
import { cluster, ground, machines, nas, phones, type Shot, swarm, walls } from "./content.ts";
import { check, type Entry, type Facts, type Profile } from "./update.ts";

const URL_OF_SITE = "https://www.cloufish.xyz/";
const here = (path: string) => new URL(path, import.meta.url);
const DIST = here("./dist/");

export interface Data {
  profile: Profile;
  facts: Facts;
  logos: Record<string, { size: number; d: string; at?: [number, number] }>;
  /** Width and height of every picture, by file name. */
  sizes: Record<string, [number, number]>;
}

export const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Reads the size out of a WebP file. */
export function webpSize(bytes: Uint8Array): [number, number] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kind = new TextDecoder().decode(bytes.subarray(12, 16));
  if (kind === "VP8 ") return [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff];
  if (kind === "VP8L") {
    const bits = view.getUint32(21, true);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (kind === "VP8X") {
    const three = (at: number) => view.getUint16(at, true) + (view.getUint8(at + 2) << 16);
    return [three(24) + 1, three(27) + 1];
  }
  throw new Error("Not a WebP picture");
}

const inline = (viewBox: string, body: string, name: string) =>
  `<svg class="${name}" viewBox="${viewBox}" aria-hidden="true" focusable="false">${body}</svg>`;
const nameOf = (entry: Entry) => entry.repo.split("/")[1];
/** "Kotlin for Android", but "Terraform, Ansible". */
const madeOf = (made: string[]) => made.reduce((a, b) => (b.startsWith("for ") ? `${a} ${b}` : `${a}, ${b}`));
const chip = (url: string, label: string) => `<a class="chip" href="${escape(url)}">${escape(label)}</a>`;

const STAR = Array.from({ length: 10 }, (_, i) => {
  const [r, a] = [i % 2 ? 3.3 : 7.2, (i * Math.PI) / 5 - Math.PI / 2];
  return `${(8 + r * Math.cos(a)).toFixed(1)} ${(8.4 + r * Math.sin(a)).toFixed(1)}`;
}).join("L");
function stars(count: number): string {
  const short = count < 1000 ? String(count) : `${Math.round(count / 100) / 10}k`;
  return `<span class="stars">${short}${
    inline("0 0 16 16", `<path class="accent" stroke-width="1.6" d="M${STAR}Z"/>`, "star")
  }<span class="hidden"> ${count === 1 ? "star" : "stars"}</span></span>`;
}

function emblem(entry: Entry): string {
  if (entry.logo) return `<img class="logo" src="/logos/${escape(entry.logo)}" alt="" width="84" height="84">`;
  const portrait = (PORTRAITS as Record<string, () => string>)[entry.fish ?? ""] ?? PORTRAITS.bones;
  return inline("0 0 112 72", portrait(), "fish");
}

const actions = (entry: Entry, { facts }: Data) => {
  if (entry.private) return "";
  const release = facts[entry.repo]?.release;
  return `<p class="chips">${chip(`https://github.com/${entry.repo}`, "View on GitHub")}${
    release ? chip(release.url, `Download ${release.tag.replace(/^v?(?=\d)/, "ver")}`) : ""
  }</p>`;
};
const about = (entry: Entry, { facts }: Data) =>
  `<p class="about">${entry.private ? "<span>Private repository</span>" : stars(facts[entry.repo]?.stars ?? 0)}<span>${
    escape(madeOf(entry.made))
  }</span></p>`;

// ---------- pictures ----------
const sizeOf = (shot: Shot, { sizes }: Data) => {
  const size = shot.clip ?? sizes[shot.file];
  if (!size) throw new Error(`static/images/${shot.file}.webp is missing`);
  return size;
};

function figure(shot: Shot, data: Data, name = ""): string {
  const [w, h] = sizeOf(shot, data);
  const night = "(prefers-color-scheme: dark)";
  const src = `/images/${shot.file}`;
  const look = `class="pic${shot.bare ? " bare" : ""}"`;
  const media = shot.clip
    ? `<div class="player"><video ${look} width="${w}" height="${h}" muted loop playsinline preload="metadata" aria-label="${
      escape(shot.alt)
    }"><source media="${night}" src="${src}-dark.mp4"><source src="${src}-light.mp4"></video><button class="chip play" type="button" hidden>Play</button></div>`
    : `<a class="open" href="${src}.webp"><picture>${
      shot.dark ? `<source media="${night}" srcset="${src}-dark.webp">` : ""
    }<img ${look} src="${src}.webp" alt="${
      escape(shot.alt)
    }" width="${w}" height="${h}" loading="lazy" decoding="async"></picture></a>`;
  return `<figure${name ? ` class="${name}"` : ""}>${media}<figcaption>${escape(shot.text)}</figcaption></figure>`;
}

/** In a row, each picture's share of the width is its shape, which makes them all equally tall. */
const share = (shot: Shot, data: Data) => {
  const [w, h] = sizeOf(shot, data);
  return Math.round((w / h) * 100);
};

function pictures(repo: string, data: Data): string {
  const screens = phones[repo];
  if (screens) return `<div class="phones">${screens.map((shot) => figure(shot, data)).join("")}</div>`;
  return (walls[repo] ?? []).map((row) =>
    `<div class="row">${row.map((shot) => figure(shot, data, `f${share(shot, data)}`)).join("")}</div>`
  ).join("\n      ");
}

/** The widths for the rows. A file of its own, because the security headers forbid style attributes. */
export function pictureCss(data: Data): string {
  const shares = new Set(Object.values(walls).flat(2).map((shot) => share(shot, data)));
  return [...shares].sort((a, b) => a - b).map((n) => `.row .f${n}{flex-grow:${n}}`).join("\n") + "\n";
}

// ---------- sections ----------
const leds = (seed: number) =>
  inline(
    "0 0 40 10",
    [0, 1, 2].map((i) =>
      `<circle class="${(seed + i) % 3 === 0 ? "koi" : "ink"} led" cx="${8 + i * 12}" cy="5" r="3.2"/>`
    )
      .join(""),
    "leds",
  );
const PORTS = inline(
  "0 0 128 14",
  Array.from({ length: 10 }, (_, i) => `<path class="ink" d="M${2 + i * 12.6} 2h8v10h-8z"/>`).join(""),
  "ports",
);

const panel = `<div class="unit panel">${PORTS}${leds(0)}</div>`;
const shelves = (rows: [string, string[]][]) =>
  `<dl>${
    rows.map(([part, names], i) =>
      `<div class="unit"><dt>${escape(part)}</dt><dd>${
        names.map((name) => `<span>${escape(name)}</span>`).join(", ")
      }</dd>${leds(i + 1)}</div>`
    ).join("")
  }</dl>`;
const SHINE = inline(
  "0 0 300 26",
  '<path class="rule" stroke-width="1.5" d="M0 3H300M22 11H278M52 18H248M96 25H204"/>',
  "shine",
);

const inRack = {
  "k8s-home-ops": () =>
    `<svg class="cable" viewBox="0 0 82 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="accent" stroke-width="4.5" d="M82 0C50 0 4 3 4 24C4 48 30 58 30 78C30 92 44 100 56 100"/></svg>
      <div class="rack rack-top">
        ${panel}
        ${shelves(cluster)}
      </div>`,
  "infrastructure-repo": () =>
    `<div class="rack rack-bottom">
        ${
      machines.map(([kind, count], i) =>
        `<ul class="machines">${
          Array.from({ length: count }, (_, j) => `<li class="unit">${escape(kind)}${leds(i + j)}</li>`).join("")
        }</ul>`
      ).join("")
    }
        <p class="unit floor">${escape(ground)}</p>
      </div>
      ${SHINE}`,
  "docker-nas-home-ops": () =>
    `<div class="rack rack-whole">
        ${panel}
        ${shelves(swarm)}
        <p class="unit floor">${escape(nas)}</p>
      </div>
      ${SHINE}`,
} as Record<string, () => string>;

function homelab(entry: Entry, data: Data): string {
  const name = nameOf(entry);
  const drawing = inRack[name]?.() ?? "";
  return `<article class="lab${drawing ? "" : " lab-small"}" id="${escape(name)}">
      <div class="entry">${emblem(entry)}<h3>${escape(name)}</h3><p>${escape(entry.text)}</p>${about(entry, data)}${
    actions(entry, data)
  }</div>
      ${drawing ? `<div class="drawing">${drawing}</div>` : ""}
    </article>`;
}

function app(entry: Entry, data: Data): string {
  const name = nameOf(entry);
  return `<article class="app" id="${escape(name)}">
      <header>${emblem(entry)}<div><h3>${escape(name)}</h3><p>${escape(entry.text)}</p>${actions(entry, data)}</div>${
    about(entry, data)
  }</header>
      ${pictures(name, data)}
    </article>`;
}

function tool(name: string, { logos }: Data): string {
  const logo = logos[name];
  const [x, y] = logo?.at ?? [0, 0];
  const drawing = logo
    ? inline(
      `${x} ${y} ${logo.size} ${logo.size}`,
      `<path class="ink" fill-rule="evenodd" d="${escape(logo.d)}"/>`,
      "tool",
    )
    : "";
  return `<li>${drawing}${escape(name)}</li>`;
}

const heading = (id: string, title: string, text: string) =>
  `<header class="heading"><h2 id="${id}-title">${escape(title)}</h2><p>${escape(text)}</p></header>`;

const head = (title: string, extra = "") =>
  `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0d1117" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preload" href="/fonts/fell-roman.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">${extra}
</head>`;

export function render(data: Data): string {
  const { profile } = data;
  const description = `${profile.tagline.join(" ")} ${profile.intro}`;
  const links = [profile.blog, ...profile.links, { url: "https://github.com/Cloufish", label: "GitHub" }];
  return `${
    head(
      profile.name,
      `
  <link rel="stylesheet" href="/pictures.css">
  <script src="/main.js" type="module"></script>
  <link rel="canonical" href="${URL_OF_SITE}">
  <meta name="description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(profile.name)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${URL_OF_SITE}">
  <meta property="og:image" content="${URL_OF_SITE}images/share.png">
  <meta name="twitter:card" content="summary_large_image">`,
    )
  }
<body id="top">
  <a class="skip" href="#homelab">Skip to the projects</a>
  <nav class="bar" aria-label="Main">
    <a href="#homelab">Homelab</a>
    <a href="#apps">Apps</a>
    <a href="#tools">${escape(profile.tools.title)}</a>
    <a href="${escape(profile.blog.url)}">Blog</a>
  </nav>

  <header class="hero">
    <div class="hello">
      <h1>${escape(profile.name)}</h1>
      <p class="tagline">${profile.tagline.map(escape).join("<br>")}</p>
      <p class="intro">${escape(profile.intro)}</p>
    </div>
    <picture class="scene">
      <source media="(prefers-color-scheme: dark)" srcset="/scene-dark.svg">
      <img src="/scene-light.svg" width="420" height="396" alt="Someone sits on a server rack with a fishing rod. The line is an orange network cable, and a cloud shaped like a fish has taken it.">
    </picture>
  </header>

  <main>
    <section id="homelab" aria-labelledby="homelab-title">
    ${heading("homelab", profile.homelab.title, profile.homelab.text)}
    ${profile.homelab.projects.map((entry) => homelab(entry, data)).join("\n    ")}
    </section>

    <section id="apps" aria-labelledby="apps-title">
    ${heading("apps", profile.apps.title, profile.apps.text)}
    ${profile.apps.projects.map((entry) => app(entry, data)).join("\n    ")}
    </section>

    <section id="tools" aria-labelledby="tools-title">
    ${heading("tools", profile.tools.title, profile.tools.text)}
    <div class="tools">${
    profile.tools.groups.map(({ name, items }) =>
      `<div><h3>${escape(name)}</h3><ul>${items.map((item) => tool(item, data)).join("")}</ul></div>`
    ).join("")
  }</div>
    </section>
  </main>

  <footer>
    <img class="avatar" src="/avatar-fish.svg" alt="" width="99" height="62">
    <p class="goodbye">${escape(profile.goodbye.text)}</p>
    <p class="chips">${links.map(({ url, label }) => chip(url, label)).join("")}</p>
  </footer>

  <dialog class="viewer" aria-label="Picture">
    <figure><img alt=""><figcaption></figcaption></figure>
    <p class="chips"><button class="chip" type="button" data-step="-1">Previous</button><button class="chip" type="button" data-step="1">Next</button><button class="chip" type="button" data-close>Close</button></p>
  </dialog>
</body>
</html>
`;
}

export const notFound = () =>
  `${head("Page not found | Cloufish")}
<body>
  <main class="lost">
    ${inline("0 0 112 72", PORTRAITS.bones(), "fish")}
    <h1>There’s no page here</h1>
    <p>The address may be mistyped, or the page may have moved.</p>
    <p class="chips">${chip("/", "See my projects")}${chip("https://blog.cloufish.xyz/", "Read the blog")}</p>
  </main>
</body>
</html>
`;

/** The fish from the avatar with a square around it, for the browser tab. */
export function favicon(fish: string): string {
  const [x, y, w, h] = fish.match(/viewBox="([^"]+)"/)?.[1].split(/[ ,]+/).map(Number) ?? [];
  if (!(w > 0 && h > 0)) throw new Error("avatar-fish.svg has no viewBox");
  const side = Math.max(w, h) * 1.02;
  return fish.replace(
    /viewBox="[^"]+"/,
    `viewBox="${[x + (w - side) / 2, y + (h - side) / 2, side, side].map((n) => +n.toFixed(2)).join(" ")}"`,
  );
}

export async function load(): Promise<Data> {
  const json = async (name: string) => JSON.parse(await Deno.readTextFile(here(`./data/${name}.json`)));
  const [profile, facts, logos] = await Promise.all([json("profile"), json("facts"), json("logos")]);
  const sizes: Data["sizes"] = {};
  for await (const { name } of Deno.readDir(here("./static/images/"))) {
    if (name.endsWith(".webp")) {
      sizes[name.slice(0, -5)] = webpSize(await Deno.readFile(here(`./static/images/${name}`)));
    }
  }
  check(profile);
  return { profile, facts, logos, sizes };
}

async function copy(from: URL, to: URL) {
  await Deno.mkdir(to, { recursive: true });
  for await (const { name, isDirectory } of Deno.readDir(from)) {
    if (isDirectory) await copy(new URL(`${name}/`, from), new URL(`${name}/`, to));
    else await Deno.copyFile(new URL(name, from), new URL(name, to));
  }
}

if (import.meta.main) {
  const data = await load();
  const avatar = await Deno.readTextFile(here("./data/avatar-fish.svg"));
  const files: Record<string, string> = {
    "index.html": render(data),
    "404.html": notFound(),
    "pictures.css": pictureCss(data),
    "scene-light.svg": sceneSvg("light"),
    "scene-dark.svg": sceneSvg("dark"),
    "avatar-fish.svg": avatar,
    "favicon.svg": favicon(avatar),
  };
  await Deno.remove(DIST, { recursive: true }).catch((error) => {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  });
  await copy(here("./static/"), DIST);
  await copy(here("./data/app-logos/"), new URL("logos/", DIST));
  for (const [name, text] of Object.entries(files)) await Deno.writeTextFile(new URL(name, DIST), text);
  console.log(
    `Built ${check(data.profile).length} projects with ${files["index.html"].match(/<figure/g)!.length - 1} pictures`,
  );
}
