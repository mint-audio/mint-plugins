// Builds the site and puts the signed plugins beside it, all into dist/: `node build.mjs SIGNED_FOLDER`.
// It needs only Node.js 22. Nothing on the site loads from anywhere else, and it counts nobody.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { plugins, sentences } from "./plugins.mjs";

const here = import.meta.dirname, out = join(here, "dist"), signed = process.argv[2];
if (!signed) throw new Error("Say where the signed plugins are: node build.mjs FOLDER");
const ADDRESS = "https://mint-audio.github.io/mint-plugins/", MINT = "https://github.com/mint-audio/mint", DOCS = `${MINT}/blob/develop/docs`;
const list = JSON.parse(await readFile(join(signed, "mint-source.json"), "utf8"));

// The page for developers is only there while there is something locked to show: see gate.mjs.
const gate = await readFile(join(here, "developers.json"), "utf8").then(JSON.parse, error => { if (error.code === "ENOENT") return null; throw error; });
const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const sizes = { "app-now-playing": [780, 1688], "dj-phone": [390, 844], dj: [1080, 560], garden: [780, 1688] };
const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#3fe0a0"/><path d="M9 21.5c0-6.6 4.6-11.2 14-11.5-.2 9.4-4.9 14-11.5 14-.9 0-1.7-.1-2.5-.3Z" fill="#04140d"/><path d="M9.5 22.5 17 15" stroke="#3fe0a0" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const style = createHash("sha256").update(await readFile(join(here, "site.css"))).digest("hex").slice(0, 8);

/** `up` is the way from a page to the start, so the site works at any address. */
function page({ up, at, title, about, body, top = "" }) {
  const picture = (name, alt, css = "shot", now = false) => {
    const [w, h] = sizes[name] ?? [1440, 900];
    return `<img src="${up}img/${name}.webp" alt="${esc(alt)}" width="${w}" height="${h}" class="${css}"${now ? "" : ' loading="lazy"'}>`;
  };
  const bar = `<header><nav class="wrap" aria-label="Main"><a class="logo" href="${up || "./"}">${logo}Mint</a><a href="${up}plugins/"${at.startsWith("plugins") ? ' aria-current="true"' : ""}>Plugins</a><a class="opt" href="${up}#install">Install</a><a class="opt" href="${DOCS}/README.md">Docs</a><a href="${MINT}">GitHub</a></nav></header>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(about)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${ADDRESS}img/share.png"><meta property="og:url" content="${ADDRESS}${at}"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${ADDRESS}${at}"><link rel="icon" href="${up}icons/mint.svg"><meta name="theme-color" content="#0d1012">
<link rel="preload" href="${up}fonts/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}site.css?${style}"></head><body>
<a class="skip" href="#main">Skip to the page</a>
${body({ bar, picture, up })}
<footer><div class="wrap"><p>Mint is free and open source, under the MIT license.</p><a href="${DOCS}/README.md">Docs</a><a href="${MINT}">GitHub</a><a href="${MINT}/discussions">Ask something</a><a href="${up}credits/">Music in the pictures</a>${gate ? `<a href="${up}developers/">For developers</a>` : ""}</div></footer>
<script src="${up}site.js" defer></script></body></html>
`;
}
const code = text => `<div class="code"><pre tabindex="0"><code>${esc(text)}</code></pre><button type="button">Copy</button></div>`;

const home = page({
  up: "", at: "", title: "Mint: your own music server", about: "Mint plays the music you have, finds more through plugins, and lets you listen together. On the web, Android and Windows, from a server of your own.",
  body: ({ bar, picture }) => `<div class="top">${bar}<main id="main" class="wrap hero"><h1>Your music, on a server of your own.</h1><p>Mint plays what you have, finds more through plugins, and lets you listen together with the people you like. On the web, on Android and on Windows.</p><div class="row"><a class="btn" href="#install">Install Mint</a><a class="btn q" href="plugins/">See the plugins</a></div>
<div class="stage">${picture("web-home", "Home in the browser: the DJ, what was played lately, playlists and mixes", "w", true)}${picture("app-now-playing", "The player in the phone app, with a large cover", "p", true)}</div></main></div>
<section class="star dj"><div class="wrap two"><div class="say"><h2>A DJ that knows what you love</h2><p>${plugins[0].text}</p><a class="btn q" href="plugins/dj/">More about the DJ</a></div>
<div class="show"><svg class="ring" viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke-width="34"><path stroke="#2ea6d6" stroke-opacity=".5" d="M204 66c62 0 108 32 132 76s26 104-8 146-92 56-144 42-98-50-108-108S94 128 124 100s50-34 80-34Z"/><path stroke="#1be58a" d="M196 62c66-4 118 30 138 82s10 110-30 148-104 46-156 24-84-70-82-128S104 92 134 78s38-14 62-16Z"/></svg>${picture("dj-phone", "The DJ in the phone app: presenters to choose from, and a field to ask for a mood, an artist or an era", "phone")}</div></div></section>
<section class="star sing"><div class="wrap"><div class="ly" aria-hidden="true"><span>Paper lanterns over the bay</span><span>We hum along, the tide hums back</span><span>Hold the note till morning light</span></div><h2>Turn the singer down and take over</h2><p>${plugins[2].text}</p><a class="btn q" href="plugins/karaoke/">More about Karaoke</a></div></section>
<section class="star mix"><div class="wrap"><div class="two"><h2>Your songs, mixed like a club night</h2><div><p>${plugins[1].text}</p><a class="btn q" href="plugins/mix/">More about Mix</a></div></div>${picture("mix", "The studio of Mix: a turning record, the parts of two songs on a timeline, pads, a beat and a mixer")}</div></section>
<section class="wrap plain"><h2>Make it look like yours</h2><p class="lead">Eight themes, or colors, fonts and textures of your own. Everybody picks one for each of their devices.</p><div class="themes">${[["hifi", "Hi-Fi"], ["arcade", "Arcade"], ["press", "The Press"]].map(([id, name]) => `<figure>${picture(`web-theme-${id}`, `Home in the theme ${name}`, "")}<figcaption>${name}</figcaption></figure>`).join("")}</div></section>
<section class="wrap plain two"><div><h2>Listen together</h2><p class="lead">Start a Jam, and everybody adds to one queue from their own device. Or blend two people’s taste into a playlist that keeps up with both.</p></div>${picture("web-jam", "A Jam with three people: the queue, and who added each song")}</section>
<section class="wrap plain"><h2>It stays yours</h2><div class="facts" style="margin-top:36px"><div><h3>Your files are safe</h3><p>Mint only ever reads your music folder. It changes nothing in it.</p></div><div><h3>You decide who gets in</h3><p>Invite the people you like. Nobody else sees anything.</p></div><div><h3>No account anywhere</h3><p>Not with us, not with a music service, not even on GitHub.</p></div><div><h3>Open source</h3><p>Read it, change it, run it. The license is MIT.</p></div></div></section>
<section class="wrap plain" id="install"><h2>Install it in 10 to 30 minutes</h2><p class="lead">On Linux, or on Windows with WSL 2. A spare PC with 2 cores, 4 GB of memory and 20 GB of free disk is enough. It asks before it installs anything, and shows the address to open when it’s done.</p>${code("curl -fsSLO https://raw.githubusercontent.com/mint-audio/mint/develop/run-local.sh\nbash run-local.sh")}<p class="note">The <a href="${DOCS}/install.md">install guide</a> goes from nothing to the first song.</p></section>`,
});

const shop = page({
  up: "../", at: "plugins/", title: "Plugins for Mint", about: "Bring music into Mint or give it something new to do: a DJ, karaoke, mixes of your own songs, free music and more.",
  body: ({ bar, picture, up }) => `<div class="shop">${bar}<div class="wrap"><h1>Plugins</h1><p class="lead">Bring in music, or give Mint something new to do. Install one on your server and it shows up on every device.</p><input id="find" type="search" placeholder="Find a plugin" aria-label="Find a plugin"></div></div>
<main id="main" class="wrap"><div class="list">${plugins.map(p => `<a class="item" href="${p.id}/" style="--from:${p.from};--to:${p.to}"><span class="f">${picture(p.picture, "", "")}</span><span class="t"><img src="${up}icons/${p.icon ?? p.id}.svg" alt="" width="56" height="56"><h2 style="font-size:20px;letter-spacing:0">${p.name}</h2><p>${p.short}</p></span></a>`).join("")}</div><p class="lead" id="none" role="status" hidden>Nothing here by that name.</p>
<div class="make"><h2>Make your own</h2><p>A plugin can bring music from somewhere, or be a whole feature with pages on the web, on phones and on Windows. Song Garden shows every part of it, and its code is yours to copy.</p><div class="row"><a class="btn" href="${DOCS}/writing-plugins.md">How to write one</a><a class="btn q" href="showcase/">Look at Song Garden</a></div></div></main>`,
});

function install(p) {
  if (p.there) return `<p>A new Mint has it already. If you took it out, get it back with:</p>${code(`mint plugins install ${p.id}`)}`;
  if (!list.plugins.some(({ id }) => id === p.id)) return `<p>Build it on your server from its code:</p>${code(`git clone ${p.code}\ncd ${p.code.split("/").at(-1)}\nMINT=mint ./build.sh --here\nmint source add "$PWD/source"\nmint plugins install ${p.id}`)}`;
  return `<p>On the computer that runs Mint, add our plugins once:</p>${code(`mint source add ${ADDRESS}`)}<p style="margin-top:24px">Then install ${p.name}${p.before ? ` and ${plugins.find(({ id }) => id === p.before).name}, which it needs` : ""}:</p>${code([p.before, p.id].filter(Boolean).map(id => `mint plugins install ${id}`).join("\n"))}<p class="note">Mint first shows what the plugin may do, and asks. Its settings are in the admin portal, under Plugins.</p>`;
}
const runs = { "linux-x86_64": "Linux on Intel and AMD", "linux-aarch64": "Linux on ARM, such as a Raspberry Pi" };
const one = p => page({
  up: "../../", at: `plugins/${p.id}/`, title: `${p.name}, a plugin for Mint`, about: p.short,
  body: ({ bar, picture, up }) => {
    const newest = list.plugins.find(({ id }) => id === p.id)?.versions[0];
    const facts = [["Made by", "Mint"], ["Needs", p.needs], ["Price", "Free"], ...(newest ? [["Version", newest.version], ["Runs on", Object.keys(newest.packages).map(kind => runs[kind] ?? kind).join("; ")], ["Size", `${(Math.max(...Object.values(newest.packages).map(({ bytes }) => bytes)) / 1e6).toFixed(1)} MB`]] : []), ...(p.code ? [["Code", `<a href="${p.code}">On GitHub</a>`]] : [])];
    return `<div class="head" style="--from:${p.from};--to:${p.to}">${bar}<div class="wrap"><a class="back" href="../">← All plugins</a><div class="two"><div><img class="i" src="${up}icons/${p.icon ?? p.id}.svg" alt="" width="104" height="104"><h1>${p.name}</h1><p>${p.text}</p><a class="btn" href="#install">Install ${p.name}</a></div>${picture(p.picture, `${p.name} in Mint`, p.picture === "garden" ? "shot tall" : "shot", true)}</div></div></div>
<main id="main"><div class="wrap plain two details"><div><h2>What you get</h2><ul class="gets">${p.gets.map(([what, how]) => `<li><h3>${what}</h3><p>${how}</p></li>`).join("")}</ul><dl>${facts.map(([what, is]) => `<dt>${what}</dt><dd>${is}</dd>`).join("")}</dl></div><div id="install"><h2>Install it</h2>${install(p)}</div></div>
${newest ? `<div class="wrap plain" style="padding-top:0"><h2 style="font-size:clamp(28px,3.4vw,40px);margin-bottom:20px">What it may do</h2><ul class="may">${sentences(newest.asks).map(text => `<li>${esc(text)}</li>`).join("")}</ul><p class="note">A plugin on the server is a program with the same rights as Mint. Our plugins are signed, so your server only takes the ones that come from us.</p></div>` : ""}</main>`;
  },
});

const music = JSON.parse(await readFile(join(here, "credits.json"), "utf8"));
const credits = page({
  up: "../", at: "credits/", title: "Music in the pictures", about: "The albums that can be seen in the pictures on this site, with their artists and licenses.",
  body: ({ bar }) => `<div class="shop">${bar}</div><main id="main" class="wrap plain" style="padding-top:24px"><h1>Music in the pictures</h1><p class="lead">These artists let everybody use their music. The covers belong to the same albums. The lyrics in the pictures are made up.</p><ul class="credits">${music.albums.map(a => `<li><a href="${esc(a.link)}">${esc(a.title)}</a> by ${esc(a.artist)}, <a href="${esc(a.licenseUrl)}">${esc(a.license)}</a></li>`).join("")}</ul></main>`,
});
const developers = gate && page({
  up: "../", at: "developers/", title: "For Mint’s developers", about: "Plugins in development, for people with the password.",
  body: ({ bar, up }) => `<div class="shop">${bar}</div><main id="main" class="wrap plain" style="padding-top:24px"><h1>For developers</h1><p class="lead">Plugins we are still working on. Ask us for the password.</p>
<form id="gate" class="row" data-locked="${esc(JSON.stringify(gate))}"><input name="password" type="password" required autocomplete="current-password" placeholder="Password" aria-label="Password" aria-describedby="said"><button class="btn">Open</button></form><p class="note" id="said" role="status"></p>
<div id="open" hidden><h2 tabindex="-1">Add them to your Mint</h2><p>Run this once on the computer that runs Mint:</p>${code("-")}<p>Mint shows a key. It has to be <b id="key"></b>.</p><p style="margin-top:24px">Then see what there is, and install one by its name:</p>${code("mint plugins\nmint plugins install NAME")}<p class="note">The command has your access in it, so please don’t pass it on. If mint isn’t found, write ~/mint-server/bin/mint instead.</p></div></main><script src="${up}developers.js" defer></script>`,
}).replace("<title>", '<meta name="robots" content="noindex"><title>');
const lost = page({ up: "/mint-plugins/", at: "404.html", title: "Not here", about: "This page isn’t here.", body: ({ bar, up }) => `<div class="shop">${bar}</div><main id="main" class="wrap plain"><h1>This page isn’t here</h1><p class="lead">It may have moved.</p><a class="btn" href="${up}">To the start</a></main>` });

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const what of ["img", "icons", "fonts", "site.css", "site.js"]) await cp(join(here, what), join(out, what), { recursive: true });
// The source that servers read. Every file has to be the one that was signed.
for (const file of ["mint-source.json", "mint-source.json.sig"]) await cp(join(signed, file), join(out, file));
for (const { id, icon, versions } of list.plugins) {
  await cp(join(signed, icon), join(out, icon));
  await cp(join(signed, icon), join(out, `icons/${id}.svg`));
  for (const { packages } of versions) for (const { file, bytes, sha256 } of Object.values(packages)) {
    const data = await readFile(join(signed, file));
    if (data.length !== bytes || createHash("sha256").update(data).digest("hex") !== sha256) throw new Error(`${file} isn't the one that was signed`);
    await writeFile(join(out, file), data);
  }
}
if (gate) await cp(join(here, "developers.js"), join(out, "developers.js"));
const write = async (at, text) => { await mkdir(join(out, at, ".."), { recursive: true }); await writeFile(join(out, at), text); };
const pages = [["index.html", home], ["plugins/index.html", shop], ["credits/index.html", credits], ["404.html", lost], ...(gate ? [["developers/index.html", developers]] : []), ...plugins.map(p => [`plugins/${p.id}/index.html`, one(p)])];
for (const [at, text] of pages) await write(at, text);
await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(([at]) => !["404.html", "developers/index.html"].includes(at)).map(([at]) => `<url><loc>${ADDRESS}${at.replace("index.html", "")}</loc></url>`).join("")}</urlset>`);
await write(".nojekyll", "");
console.log(`${pages.length} pages and ${list.plugins.length} plugins are in ${out}`);
