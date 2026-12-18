import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const { outputFiles } = await build({
  entryPoints: ["src/deck.tsx"],
  outfile: "dist/deck.js",
  bundle: true,
  write: false,
  minify: true,
  loader: { ".ttf": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "inline",
  charset: "utf8",
  target: "es2022",
});
const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
const js = outputFiles.find((f) => f.path.endsWith(".js")).text;
const notes = await readFile("src/notes.html", "utf8");
const controls = [
  ["BracketLeft", "مرحلهٔ قبلی ([)", '<path d="M5 5v14M19 5 8 12l11 7Z"/>'],
  [
    "KeyP",
    "مکث (P)",
    '<path class="pause" d="M8 5v14m8-14v14"/><path class="start" d="M6 4v16l14-8Z"/>',
  ],
  ["BracketRight", "مرحلهٔ بعدی (])", '<path d="M19 5v14M5 5l11 7-11 7Z"/>'],
  ["KeyR", "پخش از ابتدا (R)", '<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>'],
  ["", "یادداشت مدرس (N)", '<path d="M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h3"/>'],
  ["KeyF", "تمام‌صفحه (F)", '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>'],
];
await writeFile(
  "../index.html",
  `<!doctype html>
<!-- Generated from motion/src. Rebuild with npm run build in motion/. -->
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>وقتی google.com را می‌زنیم، چه اتفاقی می‌افتد؟ — راهنمای مصاحبه</title>
<style>${css}</style>
</head>
<body>
<main class="deck-viewport">
 <div class="deck-stage">
  <div id="screen"></div>
  <nav aria-label="کنترل انیمیشن">
   ${controls.map(([key, title, icon]) => `<button type="button" ${key === "KeyP" ? 'id="play"' : ""} data-key="${key}" aria-label="${title}" title="${title}"><svg viewBox="0 0 24 24">${icon}</svg></button>`).join("\n   ")}
  </nav>
 </div>
</main>
<div id="print"></div>
<dialog><article></article><button type="button">بستن یادداشت</button></dialog>
${notes}
<script>${js.replace(/[ \t]+$/gm, "").replaceAll(/<\/script/gi, "<\\/script")}</script>
</body></html>
`,
);
