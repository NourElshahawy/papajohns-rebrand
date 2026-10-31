/**
 * سكريبت مرة واحدة: بينزل صور المنيو من الموقع الرسمي لـ assets-src/menu/<category>/<id>.jpg
 * (الأصول برّه الـbuild — بعدها شغّل scripts/optimize-images.mjs عشان يعمل الـWebP في public/)
 * المصدر: item.remote في src/data/menu.js. الملفات الموجودة بيتخطاها، والفشل بيتطبع في الآخر.
 *
 *   node scripts/fetch-menu-images.mjs
 */
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { menuItems } from "../src/data/menu.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exists = (p) =>
  stat(p).then(
    () => true,
    () => false,
  );

const failures = [];
let downloaded = 0;
let skipped = 0;

for (const [category, items] of Object.entries(menuItems)) {
  for (const it of items) {
    const out = path.join(root, "assets-src", it.image.replace(/\.webp$/, ".jpg"));
    if (await exists(out)) {
      skipped++;
      continue;
    }
    try {
      const res = await fetch(it.remote);
      const type = res.headers.get("content-type") ?? "";
      if (!res.ok || !type.startsWith("image/")) throw new Error(`HTTP ${res.status} ${type}`);
      await mkdir(path.dirname(out), { recursive: true });
      await writeFile(out, Buffer.from(await res.arrayBuffer()));
      downloaded++;
      console.log(`ok   ${category}/${it.id}`);
    } catch (err) {
      failures.push({ category, id: it.id, url: it.remote, error: err.message });
      console.log(`FAIL ${category}/${it.id} — ${err.message}`);
    }
  }
}

console.log(`\ndownloaded ${downloaded}, skipped ${skipped}, failed ${failures.length}`);
for (const f of failures) console.log(`  ${f.category}/${f.id}: ${f.url} (${f.error})`);
process.exitCode = failures.length ? 1 : 0;
