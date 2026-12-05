import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
import fs from "node:fs";

const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({
  executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" },
});

const [w = "430", h = "932", tag = "phone"] = process.argv.slice(2);
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await page.mouse.click(+w / 2, +h / 2);
await page.waitForTimeout(400);

fs.mkdirSync("shots", { recursive: true });
await page.addStyleTag({ content: ".rl-top,.rl-foot,.rl-exit,.rl-toast{display:none!important}.rl-progress{opacity:0!important}" });

const total = await page.locator(".rl-progress .seg").count();
const NB = Number(process.env.NB ?? 6);
const GAP = Number(process.env.GAP ?? 700);
const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
for (let i = 0; i < total; i++) {
  if (ONLY && !ONLY.includes(i)) continue;
  await page.evaluate((n) => document.querySelectorAll(".rl-progress .seg")[n].click(), i);
  await page.waitForTimeout(120);
  for (let b = 0; b < NB; b++) {
    await page.waitForTimeout(GAP);
    const cur = await page.evaluate(() => [...document.querySelectorAll(".chapter:not(.leaving)")].map((e) => e.dataset.chapter).join(","));
    await page.screenshot({ path: `shots/${tag}-c${String(i + 1).padStart(2, "0")}-b${b}.png` });
    if (b === 0) console.log(`seg ${i} -> ${cur}`);
  }
}
console.log(tag, "done", total, "chapters");
await browser.close();
