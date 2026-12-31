// Fetches what the site takes from GitHub into data/. Usage: deno task update
//
// The list of projects and all their words are the profile README's own settings,
// data/config.json in Cloufish/Cloufish. Stars and releases come from GitHub's API.

const PROFILE = "https://raw.githubusercontent.com/Cloufish/Cloufish/HEAD/data/";
const DATA = new URL("./data/", import.meta.url);

export interface Entry {
  repo: string;
  /** Nobody else can open it, so it gets no link and no stars. */
  private?: boolean;
  fish?: string;
  logo?: string;
  made: string[];
  text: string;
}
interface Group {
  title: string;
  text: string;
  projects: Entry[];
}
export interface Profile {
  name: string;
  tagline: string[];
  intro: string;
  blog: { url: string; label: string };
  links: { url: string; label: string }[];
  homelab: Group;
  apps: Group;
  tools: { title: string; text: string; groups: { name: string; items: string[] }[] };
  /** The fish is the one from the avatar, a file name in the README's data folder. */
  goodbye: { fish: string; text: string; alt: string };
}
export type Facts = Record<string, { stars: number; release: { tag: string; url: string } | null }>;

async function get(url: string, headers: HeadersInit = {}): Promise<Response> {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
  if (!response.ok && response.status !== 404) throw new Error(`${url} answered ${response.status}`);
  return response;
}

async function profileFile(name: string): Promise<string> {
  const response = await get(PROFILE + name);
  if (!response.ok) throw new Error(`The profile README has no data/${name}`);
  return await response.text();
}

/** Stops with a clear message if the README's settings no longer have the shape the site expects. */
export function check(profile: Profile): Entry[] {
  const entries = [...(profile.homelab?.projects ?? []), ...(profile.apps?.projects ?? [])];
  if (!profile.homelab?.projects?.length || !profile.apps?.projects?.length) {
    throw new Error("config.json: homelab.projects or apps.projects is empty");
  }
  for (const { repo, logo, made, text } of entries) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`config.json: "${repo}" is not a repository`);
    if (logo !== undefined && !/^[\w-]+\.svg$/.test(logo)) throw new Error(`config.json: odd logo name "${logo}"`);
    if (!Array.isArray(made) || !text) throw new Error(`config.json: ${repo} needs "made" and "text"`);
  }
  const fish = profile.goodbye?.fish;
  if (!/^[\w-]+\.svg$/.test(fish ?? "")) throw new Error(`config.json: odd goodbye.fish "${fish}"`);
  return entries;
}

async function factsOf(repo: string, headers: HeadersInit): Promise<Facts[string]> {
  const api = `https://api.github.com/repos/${repo}`;
  const [about, latest] = await Promise.all([get(api, headers), get(`${api}/releases/latest`, headers)]);
  if (!about.ok) throw new Error(`GitHub doesn't show ${repo}. Is it private?`);
  const release = latest.ok ? await latest.json() : (await latest.body?.cancel(), null);
  return {
    stars: (await about.json()).stargazers_count,
    release: release && { tag: release.tag_name, url: release.html_url },
  };
}

if (import.meta.main) {
  const token = Deno.env.get("GITHUB_TOKEN");
  const headers: HeadersInit = token ? { authorization: `Bearer ${token}` } : {};
  const [config, logos] = await Promise.all([profileFile("config.json"), profileFile("logos.json")]);
  const profile: Profile = JSON.parse(config);
  const entries = check(profile);
  const facts: Facts = Object.fromEntries(
    await Promise.all(
      entries.filter((entry) => !entry.private).map(async ({ repo }) => [repo, await factsOf(repo, headers)] as const),
    ),
  );
  const names = entries.flatMap((entry) => entry.logo ?? []);
  const drawings = await Promise.all(names.map((name) => profileFile(`app-logos/${name}`)));
  const avatar = await profileFile(profile.goodbye.fish);
  JSON.parse(logos);

  // Everything arrived, so now it can replace the old copy.
  await Deno.mkdir(new URL("app-logos/", DATA), { recursive: true });
  await Promise.all([
    Deno.writeTextFile(new URL("profile.json", DATA), config),
    Deno.writeTextFile(new URL("logos.json", DATA), logos),
    Deno.writeTextFile(new URL("avatar-fish.svg", DATA), avatar),
    Deno.writeTextFile(new URL("facts.json", DATA), JSON.stringify(facts, null, 2) + "\n"),
    ...names.map((name, i) => Deno.writeTextFile(new URL(`app-logos/${name}`, DATA), drawings[i])),
  ]);
  console.log(`Updated ${entries.length} projects: ${entries.map((entry) => entry.repo.split("/")[1]).join(", ")}`);
}
