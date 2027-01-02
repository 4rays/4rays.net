/**
 * Renders the link preview images from the built pages.
 *
 *   pnpm previews                     writes public/previews/
 *   pnpm previews --social <file.png> also writes the 2400x1350 xbridge image
 *
 * Each shot opens a real page with extra CSS that hides everything but the
 * artwork, so the images always match the site. Needs macOS with the agweb CLI
 * and a Retina (2x) display.
 */
import {execFile} from "node:child_process";
import {mkdir, mkdtemp, readFile, rm} from "node:fs/promises";
import {createServer} from "node:http";
import {tmpdir} from "node:os";
import {dirname, extname, join, resolve} from "node:path";
import {parseArgs, promisify} from "node:util";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const PREVIEWS = join(ROOT, "public/previews");

const {values: options} = parseArgs({options: {social: {type: "string"}}});

/** The woven band alone, centred on the page's dark blue. */
const band = `
  .top, .hero-copy, section, footer { display: none !important; }
  html, body { height: 100%; overflow: hidden; }
  .page { display: grid; align-content: center; height: 100vh; }
  .tilt { margin-block: 0 !important; }
  .tilt .band { height: 365px !important; }
`;

/** The home page's hero alone, with the logo fully drawn. */
const hero = `
  .intro, .work, footer { display: none !important; }
  html, body { height: 100%; overflow: hidden; }
  main {
    display: grid;
    place-content: center;
    width: auto !important;
    max-width: none !important;
    padding: 0 !important;
  }
  .logo { margin: 0 !important; }
  .logo path {
    animation: none !important;
    stroke-dasharray: none !important;
    stroke-dashoffset: 0 !important;
    stroke-width: 5px !important;
  }
  .wordmark { animation: none !important; white-space: nowrap; }
`;

/**
 * The CompanyLogo.astro outline with every edge drawn once and every corner on
 * one shared point. The component draws some edges twice, a pixel or so apart,
 * which shows at the thicker stroke used here.
 */
const LOGO = [
  // Long beam
  "M219 63H275L298.5 27H243.5L219 63L294 189",
  "M298.5 27L480 347.3L459.5 389L275 63",
  // Left beam
  "M267.2 144H153L33 350L56.4 389H240",
  "M33 350H222.5L178 270",
  "M294 189H177L103 311H200.8",
  "M177 189L202 230L153 311",
  // Inner face
  "M202 230H318.5L387.5 350H273L202 230",
  "M251 230L299 310H364.5M299 310L273 350",
  // Lower beam
  "M240 389L297 485H344L367 451.3L333 389",
  "M344 485L289.5 389H459.5"
].join("");

const SHOTS = [
  {
    page: "/xbridge/",
    width: 1200,
    height: 630,
    css: band,
    file: join(PREVIEWS, "xbridge.png")
  },
  {
    page: "/",
    width: 1200,
    height: 630,
    theme: "light",
    css: `${hero}
      :root {
        --background: var(--accent) !important;
        --foreground: var(--stamp-foreground) !important;
        --logo: var(--stamp-foreground) !important;
        --lattice-base: rgb(255 241 230 / 0.16) !important;
        --lattice-ambient: 255 241 230 !important;
        --lattice-calm: 255 241 230 !important;
        --lattice-ambient-alpha: 0.7 !important;
      }
      .lattice { mask: radial-gradient(ellipse 400px 300px, transparent 75%, #000 115%); }
      .logo { width: 370px !important; }
      .wordmark {
        margin-top: 24px !important;
        font-size: 72px !important;
        font-weight: 400 !important;
      }
    `,
    logo: LOGO,
    file: join(PREVIEWS, "four-rays.png")
  }
];

if (options.social) {
  SHOTS.push({
    page: "/xbridge/",
    width: 1200,
    height: 675,
    css: band,
    file: resolve(options.social),
    fullSize: true
  });
}

const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

// The lattice draws one fixed frame when it sees reduced motion, so every run
// gives the same image.
const reduceMotion = `<script>{
  const real = window.matchMedia.bind(window);
  window.matchMedia = (query) =>
    query.includes("prefers-reduced-motion")
      ? Object.assign(new EventTarget(), {matches: true, media: query})
      : real(query);
}</script>`;

function prepare(html, {theme, css, logo}) {
  const setTheme = theme
    ? `<script>localStorage.theme = "${theme}";</script>`
    : "";
  if (logo) {
    const artwork = /(<svg[^>]*class="logo"[^>]*>).*?<\/svg>/s;
    if (!artwork.test(html)) throw new Error("No logo on the page");
    html = html.replace(
      artwork,
      `$1<path d="${logo}" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg>`
    );
  }
  return html
    .replace("<head>", `<head>${reduceMotion}${setTheme}`)
    .replace("</head>", `<style>${css}</style></head>`);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const path = url.pathname.replace(/\/$/, "/index.html");
  try {
    let body = await readFile(join(DIST, path));
    const shot = SHOTS[url.searchParams.get("shot") ?? -1];
    if (shot) body = prepare(String(body), shot);
    response.writeHead(200, {
      "content-type": TYPES[extname(path)] ?? "application/octet-stream"
    });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;

const run = promisify(execFile);
const temp = await mkdtemp(join(tmpdir(), "preview-images-"));

async function capture(shot, index) {
  // One workspace per shot, so that the shots can run at the same time.
  const workspace = `preview-images-${process.pid}-${index}`;
  const agweb = (...args) => run("agweb", ["-w", workspace, ...args]);
  const raw = join(temp, `${index}.png`);

  try {
    await agweb("open", "about:blank");
    await agweb("resize", String(shot.width), String(shot.height));
    await agweb("goto", `${origin}${shot.page}?shot=${index}`);
    await agweb("wait", "--load");
    // Time for the fonts and the canvas to draw.
    await agweb("wait", "1000");
    await agweb("screenshot", "--full-resolution", `--filename=${raw}`);
  } finally {
    await agweb("close").catch(() => {});
  }

  const image = sharp(raw);
  const {width} = await image.metadata();
  if (width !== shot.width * 2) {
    throw new Error(`Expected a 2x screenshot, got ${width}px wide`);
  }
  await mkdir(dirname(shot.file), {recursive: true});
  const output = shot.fullSize
    ? image.png({compressionLevel: 9})
    : image
        .resize(shot.width, shot.height)
        .png({palette: true, quality: 90, effort: 10});
  const {size} = await output.toFile(shot.file);
  console.log(`${shot.file} (${Math.round(size / 1024)} KB)`);
}

try {
  const results = await Promise.allSettled(SHOTS.map(capture));
  for (const {reason} of results.filter((r) => r.status === "rejected")) {
    console.error(reason);
    process.exitCode = 1;
  }
} finally {
  server.close();
  await rm(temp, {recursive: true, force: true});
}
