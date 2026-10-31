/**
 * بيبني كل صور الموقع من الأصول في assets-src/ (برّه الـbuild) لـpublic/:
 *   - WebP بالمقاسات اللي بتتعرض فعلًا (شوف SIZES تحت)، والخلفية JPG q80 بمقاسين
 *   - thumbnails الوصفات الجاهزة: كل وصفة بتترسم مرة واحدة (96px) → public/presets/<id>.webp
 *   - favicon set + site.webmanifest (اللوجو الأبيض على بادج أحمر)
 *   - og-image 1200×630 (رخامة + عجينة + لوجو)
 *   - robots.txt + sitemap.xml
 *
 *   node scripts/optimize-images.mjs
 *
 * sharp = devDependency للسكريبت بس — مش داخل الـbundle.
 */
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "assets-src");
const OUT = path.join(root, "public");
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);

const { toppings } = await imp("src/data/toppings.js");
const { pizzas } = await imp("src/data/pizzas.js");
const { piecePositions, sprinklePositions, PIZZA_GEOMETRY } = await imp("src/lib/piecePositions.js");

const BRAND_RED = "#c8102e"; // = --pj-red
const CREAM = "#fff8ef"; // = --pj-cream
const SITE_URL = await siteUrl();

/** المقاسات حسب المكان (أول match يكسب). kind: webp | jpg */
const SIZES = [
  { test: /^pizza\/|^box\/|^toppings\/.*-layer\.png$/, widths: [1200, 600], suffix: true },
  { test: /^toppings\/.*-(piece|chip)\.png$/, widths: [256] },
  { test: /^hand\//, widths: [900] },
  { test: /^bg\//, widths: [1920, 1280], suffix: true, kind: "jpg" },
  { test: /^(menu|offers)\//, widths: [800], quality: 72 }, // صور فوتوغرافية من غير شفافية
  { test: /^ui\//, widths: [400] }, // التايمر بيتعرض 200px
  { test: /^Logo\//, widths: [420] }, // بادج الهيدر لحد 52px ارتفاع × 2x
];

async function siteUrl() {
  try {
    const env = await readFile(path.join(root, ".env"), "utf8");
    const m = env.match(/^VITE_SITE_URL=(.+)$/m);
    if (m) return m[1].trim().replace(/\/$/, "");
  } catch {
    /* no .env */
  }
  return "https://papajohns-rebrand.vercel.app";
}

async function walk(dir, base = dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p, base)));
    else if (/\.(png|jpe?g)$/i.test(name)) out.push(path.relative(base, p).split(path.sep).join("/"));
  }
  return out;
}

async function write(rel, buffer) {
  const file = path.join(OUT, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buffer);
  return buffer.length;
}

const kb = (n) => `${Math.round(n / 1024)}KB`;
const report = [];

// ---------------------------------------------------------------- 1. variants
for (const rel of await walk(SRC)) {
  const rule = SIZES.find((r) => r.test.test(rel));
  if (!rule) {
    console.log(`skip (no size rule): ${rel}`);
    continue;
  }
  const input = path.join(SRC, rel);
  const stem = rel.replace(/\.(png|jpe?g)$/i, "");
  const before = (await stat(input)).size;
  for (const w of rule.widths) {
    const img = sharp(input).resize({ width: w, withoutEnlargement: true });
    const ext = rule.kind === "jpg" ? "jpg" : "webp";
    const buf =
      ext === "jpg"
        ? await img.jpeg({ quality: 80, mozjpeg: true }).toBuffer()
        : await img.webp({ quality: rule.quality ?? 80, alphaQuality: 90, effort: 5 }).toBuffer();
    const outRel = `${stem}${rule.suffix ? `-${w}` : ""}.${ext}`;
    report.push([rel, kb(before), outRel, kb(await write(outRel, buf))]);
  }
}

// ---------------------------------------------------------------- 2. preset thumbnails
const THUMB = 96;
const R = THUMB * 4; // بنرسم كبير وبعدين نصغّر عشان الحواف تبقى ناعمة
const toppingById = Object.fromEntries(toppings.map((t) => [t.id, t]));
const srcOf = (publicPath) => path.join(SRC, publicPath.replace(/^\//, "").replace(/(-600|-1200)?\.webp$/, ".png"));

async function circle(input, size) {
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
  return sharp(input)
    .resize(size, size, { fit: "cover" })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function renderPreset(pizza) {
  const layers = pizza.ingredients
    .map((id) => toppingById[id])
    .filter(Boolean)
    .sort((a, b) => a.zIndex - b.zIndex);
  const comps = [];
  for (const tp of layers) {
    if (tp.category === "sauce" || tp.category === "cheese") {
      if (!tp.layer) continue;
      const inset = tp.category === "cheese" ? PIZZA_GEOMETRY.cheeseInset : PIZZA_GEOMETRY.sauceInset;
      const size = Math.round(R * (1 - 2 * inset));
      const off = Math.round(R * inset);
      comps.push({ input: await circle(srcOf(`${tp.layer}-600.webp`), size), left: off, top: off });
      continue;
    }
    if (!tp.piece) {
      const d = Math.max(2, Math.round(R * PIZZA_GEOMETRY.speck));
      for (const p of sprinklePositions(tp.id, tp.pieces)) {
        const dot = Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="${tp.color}"/></svg>`);
        comps.push({ input: dot, left: Math.round((R * p.x) / 100 - d / 2), top: Math.round((R * p.y) / 100 - d / 2) });
      }
      continue;
    }
    const size = Math.round(R * PIZZA_GEOMETRY.piece);
    const pieceSrc = srcOf(tp.piece.replace(/\.webp$/, ".png"));
    for (const p of piecePositions(tp.id, tp.pieces)) {
      const buf = await sharp(pieceSrc)
        .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .rotate(p.rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      const { width, height } = await sharp(buf).metadata();
      comps.push({ input: buf, left: Math.round((R * p.x) / 100 - width / 2), top: Math.round((R * p.y) / 100 - height / 2) });
    }
  }
  const dough = await sharp(path.join(SRC, "pizza/dough-baked.png"))
    .resize(R, R, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const big = await sharp(dough).composite(comps).png().toBuffer();
  return sharp(big).resize(THUMB, THUMB).webp({ quality: 82, alphaQuality: 90 }).toBuffer();
}

let presetBytes = 0;
const presetIds = [];
for (const pizza of pizzas.filter((p) => !p.familyOnly && p.ingredients.length)) {
  presetBytes += await write(`presets/${pizza.id}.webp`, await renderPreset(pizza));
  presetIds.push(pizza.id);
}

// ---------------------------------------------------------------- 3. favicon set + manifest
const logo = path.join(SRC, "Logo/papalogo.png");

/** اللوجو الأبيض في نص بادج أحمر. pad = نسبة الهامش، radius = نسبة استدارة الركن */
async function badge(size, { pad = 0.12, radius = 0.22 } = {}) {
  const bg = Buffer.from(
    `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * radius}" fill="${BRAND_RED}"/></svg>`,
  );
  const inner = Math.round(size * (1 - 2 * pad));
  const mark = await sharp(logo).resize({ width: inner, height: inner, fit: "inside" }).png().toBuffer();
  const { width, height } = await sharp(mark).metadata();
  return sharp(bg)
    .composite([{ input: mark, left: Math.round((size - width) / 2), top: Math.round((size - height) / 2) }])
    .png()
    .toBuffer();
}

/** ICO بيحتوي PNG جوّاه (مدعوم في كل المتصفحات الحالية) */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const icoSizes = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await badge(size, { pad: 0.06, radius: 0.18 }) })),
);
await write("favicon.ico", ico(icoSizes));
const svgMark = (await sharp(logo).resize({ width: 400 }).png().toBuffer()).toString("base64");
await write(
  "favicon.svg",
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${BRAND_RED}"/><image x="5" y="21.5" width="54" height="22.7" href="data:image/png;base64,${svgMark}"/></svg>`,
  ),
);
await write("apple-touch-icon.png", await badge(180, { pad: 0.1, radius: 0 }));
await write("icon-192.png", await badge(192));
await write("icon-512.png", await badge(512));
await write("icon-512-maskable.png", await badge(512, { pad: 0.2, radius: 0 }));
await write(
  "site.webmanifest",
  Buffer.from(
    JSON.stringify(
      {
        name: "بابا جونز مصر",
        short_name: "بابا جونز",
        description: "مكونات أفضل. بيتزا أفضل. ابني بيتزاك على ذوقك.",
        lang: "ar",
        dir: "rtl",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: BRAND_RED,
        background_color: CREAM,
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      null,
      2,
    ),
  ),
);

// ---------------------------------------------------------------- 4. og-image 1200×630
{
  const W = 1200;
  const H = 630;
  const bg = await sharp(path.join(SRC, "bg/table.jpg")).resize(W, H, { fit: "cover", position: "top" }).toBuffer();
  const doughSize = 470;
  const dough = await sharp(path.join(SRC, "pizza/dough-raw.png"))
    .resize(doughSize, doughSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const shadow = Buffer.from(
    `<svg width="${W}" height="${H}"><defs><radialGradient id="g"><stop offset="0.55" stop-color="#000" stop-opacity="0.28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${W / 2}" cy="${H / 2 + 22}" rx="270" ry="250" fill="url(#g)"/></svg>`,
  );
  const badgeW = 300;
  const badgeH = 126;
  const tag = Buffer.from(
    `<svg width="${badgeW}" height="${badgeH}"><rect width="${badgeW}" height="${badgeH}" rx="22" fill="${BRAND_RED}"/></svg>`,
  );
  const mark = await sharp(logo).resize({ width: badgeW - 60 }).png().toBuffer();
  const markMeta = await sharp(mark).metadata();
  const badgeBuf = await sharp(tag)
    .composite([{ input: mark, left: 30, top: Math.round((badgeH - markMeta.height) / 2) }])
    .png()
    .toBuffer();
  const og = await sharp(bg)
    .composite([
      { input: shadow, left: 0, top: 0 },
      { input: dough, left: Math.round((W - doughSize) / 2), top: Math.round((H - doughSize) / 2) },
      { input: badgeBuf, left: W - badgeW - 48, top: 40 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await write("og/og-image.jpg", og);
}

// ---------------------------------------------------------------- 5. robots + sitemap
await write("robots.txt", Buffer.from(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`));
await write(
  "sitemap.xml",
  Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE_URL}/</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE_URL}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/?lang=en"/>
    <changefreq>weekly</changefreq>
  </url>
</urlset>
`),
);

// ---------------------------------------------------------------- report
const total = (arr, i) => arr.reduce((s, r) => s + parseInt(r[i], 10), 0);
const uniqSrc = new Map(report.map((r) => [r[0], parseInt(r[1], 10)]));
console.log(`variants: ${report.length} files from ${uniqSrc.size} originals`);
console.log(`  originals ${Math.round([...uniqSrc.values()].reduce((a, b) => a + b, 0) / 1024)}MB → output ${Math.round(total(report, 3) / 1024)}MB`);
console.log(`presets: ${presetIds.length} thumbnails, ${kb(presetBytes)} total`);
console.log(`site: favicon.ico/svg, apple-touch-icon, icon-192/512(+maskable), site.webmanifest, og/og-image.jpg, robots.txt, sitemap.xml (${SITE_URL})`);
