import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const [w,h,ch] = process.argv.slice(2);
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1300);
await page.mouse.click(+w/2, +h/2);
await page.waitForTimeout(400);
await page.locator(".rl-progress .seg").nth(+ch).click({ force: true });
await page.waitForTimeout(2400);
console.log(await page.evaluate(() => {
  const stage = document.querySelector(".rl-stage").getBoundingClientRect();
  const out = [`stage ${Math.round(stage.width)}x${Math.round(stage.height)} @${Math.round(stage.x)},${Math.round(stage.y)}  u=${getComputedStyle(document.querySelector(".rl-stage")).getPropertyValue("--u")}`];
  for (const sel of [".stats-main", ".stat-num", ".stat-val", ".stat-unit", ".stat-label", ".stat-quip", ".stats-idx"]) {
    const e = document.querySelector(sel);
    if (!e) { out.push(`${sel} MISSING`); continue; }
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    out.push(`${sel} x${Math.round(r.x)} y${Math.round(r.y)} w${Math.round(r.width)} h${Math.round(r.height)} fs=${cs.fontSize} op=${cs.opacity} right=${Math.round(r.right)} (stage right ${Math.round(stage.right)})`);
  }
  return out.join("\n");
}));
await browser.close();
