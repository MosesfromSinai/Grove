// Dev-only: regenerates the PWA icons in public/icons from the app logo's leaf (a cream leaf on
// Grove green), with the leaf inside the center 60% so maskable icons never crop it.
// Run: node scripts/make-icons.mjs  (uses the Playwright dev dependency; set CHROMIUM_PATH to
// point at a local Chromium if Playwright's own browser isn't installed).
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const GREEN = "#1E7A46";
const CREAM = "#FBF7EF";
const LEAF = '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19 13 11"/>';
const LEAF_EXTENT = 16.4; // the leaf's width and height in its 24-unit box, stroke included

function svg(size) {
  const scale = (size * 0.6) / LEAF_EXTENT;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><title>Grove</title><rect width="${size}" height="${size}" fill="${GREEN}"/><g transform="translate(${size / 2} ${size / 2}) scale(${scale}) translate(-12 -12)" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${LEAF}</g></svg>`;
}

const icons = [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["public/icons/maskable-512.png", 512],
  ["public/icons/apple-touch-icon.png", 180],
];

writeFileSync("public/icons/grove.svg", svg(512) + "\n");
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const [file, size] of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<html><body style="margin:0">${svg(size)}</body></html>`);
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
}
await browser.close();
console.log("Wrote", icons.map(([file]) => file).join(", "), "and public/icons/grove.svg");
