import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
import fs from "node:fs";

/* Screenshot exact moments of the reel: seek to a chapter, wait, pause the
   master clock, shoot. Pausing freezes CSS animations too, so the frame is
   stable while the (slow) capture happens. */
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
if (!process.env.CHROME) await page.addStyleTag({ content: ".rl-top,.rl-foot,.rl-exit,.rl-toast{display:none!important}.rl-progress{opacity:0!important}" });

const chaptersToShoot = (process.env.CH ?? "0").split(",").map(Number);
const offsets = (process.env.AT ?? "400,1200,2000,3000,4000,5000").split(",").map(Number);

for (const i of chaptersToShoot) {
  let prev = 0;
  for (const at of offsets) {
    await page.evaluate((n) => document.querySelectorAll(".rl-progress .seg")[n].click(), i);
    // the seek is instant; wait the absolute offset from the chapter start
    await page.waitForTimeout(at);
    await page.keyboard.press(" ");
    await page.waitForTimeout(120);
    const cur = await page.evaluate(() => [...document.querySelectorAll(".chapter:not(.leaving)")].map((e) => e.dataset.chapter).join(","));
    await page.screenshot({ path: `shots/${tag}-c${String(i + 1).padStart(2, "0")}-t${at}.png` });
    console.log(`seg ${i} (${cur}) @${at}ms`);
    await page.keyboard.press(" ");
    prev = at;
  }
}
await browser.close();
