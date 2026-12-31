import { assert, assertEquals, assertStringIncludes, assertThrows } from "@std/assert";
import { escape, favicon, load, notFound, pictureCss, render, webpSize } from "./build.ts";
import { phones, walls } from "./content.ts";
import { check, type Profile } from "./update.ts";

const data = await load();
const html = render(data);
const shots = [...Object.values(phones).flat(), ...Object.values(walls).flat(2)];
const files = async (path: string) => {
  const names = [];
  for await (const { name } of Deno.readDir(new URL(path, import.meta.url))) names.push(name);
  return names;
};

Deno.test("shows every project of the profile README, in its order", () => {
  const { homelab, apps } = data.profile;
  let from = 0;
  for (const { repo, text, private: hidden } of [...homelab.projects, ...apps.projects]) {
    const at = html.indexOf(`<article`, html.indexOf(`id="${repo.split("/")[1]}"`, from) - 40);
    assert(at > from, `${repo} is missing or out of order`);
    assertStringIncludes(html.slice(at), escape(text));
    if (hidden) assert(!html.includes(`href="https://github.com/${repo}"`), `${repo} is private, but has a link`);
    else assertStringIncludes(html.slice(at), `href="https://github.com/${repo}"`);
    from = at;
  }
});

Deno.test("pictures belong to a project that is on the page", () => {
  const names = data.profile.apps.projects.map(({ repo }) => repo.split("/")[1]);
  for (const name of [...Object.keys(phones), ...Object.keys(walls)]) assert(names.includes(name), name);
});

Deno.test("every picture file is used, and every used file exists", async () => {
  const used = shots.flatMap(({ file, dark, clip }) =>
    clip ? [`${file}-light.mp4`, `${file}-dark.mp4`] : [`${file}.webp`, ...(dark ? [`${file}-dark.webp`] : [])]
  );
  assertEquals([...used, "share.png"].sort(), (await files("./static/images/")).sort());
});

Deno.test("every picture has a description and a line of text", () => {
  for (const { file, alt, text } of shots) assert(alt.length > 15 && text.length > 5 && alt !== text, file);
});

Deno.test("links inside the site lead somewhere", async () => {
  const built = [
    "style.css",
    "main.js",
    "pictures.css",
    "scene-light.svg",
    "scene-dark.svg",
    "avatar-fish.svg",
    "favicon.svg",
  ];
  const known = new Set([
    "/",
    ...[...built, ...await files("./static/")].map((name) => `/${name}`),
    ...(await files("./static/images/")).map((name) => `/images/${name}`),
    ...(await files("./static/fonts/")).map((name) => `/fonts/${name}`),
    ...(await files("./data/app-logos/")).map((name) => `/logos/${name}`),
  ]);
  for (const page of [html, notFound()]) {
    for (const [, url] of page.matchAll(/(?:href|src|srcset)="([^"]*)"/g)) {
      if (url.startsWith("#")) assertStringIncludes(page, `id="${url.slice(1)}"`);
      else if (!url.startsWith("https://")) assert(known.has(url), `${url} doesn't exist`);
    }
  }
});

Deno.test("every font in the stylesheet exists", async () => {
  const css = await Deno.readTextFile(new URL("./static/style.css", import.meta.url));
  const fonts = await files("./static/fonts/");
  const used = [...css.matchAll(/url\("\/fonts\/([^"]+)"\)/g)].map(([, name]) => name);
  assertEquals(used.sort(), fonts.filter((name) => name.endsWith(".woff2")).sort());
});

Deno.test("no ID is used twice", () => {
  const ids = [...html.matchAll(/ id="([^"]*)"/g)].map(([, id]) => id);
  assertEquals(ids.length, new Set(ids).size);
});

Deno.test("nothing the security headers would block", () => {
  for (const page of [html, notFound()]) {
    assert(!/ style="|<style| on\w+="|<script(?![^>]* src=)/.test(page));
  }
});

Deno.test("text from the README can't break the page", () => {
  const profile = structuredClone(data.profile);
  profile.apps.projects[0].text = `<script>alert("1")</script>`;
  const page = render({ ...data, profile });
  assert(!page.includes("<script>alert"));
  assertStringIncludes(page, "&lt;script&gt;alert(&quot;1&quot;)");
});

Deno.test("a project without pictures, logo or facts still gets a place", () => {
  const profile = structuredClone(data.profile);
  profile.apps.projects.push({ repo: "Cloufish/brand-new", made: ["Go"], text: "Something new." });
  const page = render({ ...data, profile });
  assertStringIncludes(page, `id="brand-new"`);
  assertStringIncludes(page, "Something new.");
});

Deno.test("stops when the README's settings are empty or odd", () => {
  const change = (edit: (profile: Profile) => void) => {
    const profile = structuredClone(data.profile);
    edit(profile);
    return () => check(profile);
  };
  assertThrows(change((p) => p.apps.projects = []), Error, "empty");
  assertThrows(change((p) => p.homelab.projects[0].repo = "nonsense"), Error, "not a repository");
  assertThrows(change((p) => p.apps.projects[0].logo = "../../secret.svg"), Error, "odd logo");
  assertThrows(change((p) => p.goodbye.fish = "../secret.svg"), Error, "odd goodbye.fish");
});

Deno.test("the tab icon is the avatar's fish in the middle of a square", async () => {
  const fish = await Deno.readTextFile(new URL("./data/avatar-fish.svg", import.meta.url));
  const [x, y, w, h] = favicon(fish).match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  const [x0, y0, w0, h0] = fish.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  assertEquals(w, h);
  assert(w >= w0 && h >= h0);
  assert(Math.abs(x + w / 2 - (x0 + w0 / 2)) < 0.01 && Math.abs(y + h / 2 - (y0 + h0 / 2)) < 0.01);
});

Deno.test("reads the size of a WebP picture", async () => {
  assertEquals(data.sizes["vocabsieve-mobile-transcript"], [600, 1333]);
  const png = await Deno.readFile(new URL("./static/images/share.png", import.meta.url));
  assertThrows(() => webpSize(png), Error, "Not a WebP");
});

Deno.test("every picture in a row has a width", () => {
  const css = pictureCss(data);
  for (const [, name] of html.matchAll(/<figure class="(f\d+)"/g)) assertStringIncludes(css, `.${name}{`);
});

Deno.test("the download button says ver and the number", () => {
  const { repo } = data.profile.apps.projects[0];
  const button = (tag: string) =>
    render({ ...data, facts: { [repo]: { stars: 1, release: { tag, url: "https://example.com/" } } } });
  assertStringIncludes(button("v1.2.3"), ">Download ver1.2.3<");
  assertStringIncludes(button("1.2.3"), ">Download ver1.2.3<");
});
