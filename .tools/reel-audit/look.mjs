import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
import { mkdirSync } from "node:fs";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
mkdirSync("/tmp/look", { recursive: true });
const [w, h, prefix] = process.argv.slice(2);
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.mouse.click(+w/2, +h*0.7);
await page.waitForTimeout(600);
// hide the chrome so the visual field is judged on its own
await page.addStyleTag({ content: ".rl-top,.rl-foot,.rl-progress{opacity:0!important}" });
const total = await page.locator(".rl-progress .seg").count();
for (let i = 0; i < total; i++) {
  await page.locator(".rl-progress .seg").nth(i).click({ force: true });
  await page.waitForTimeout(2300);
  await page.screenshot({ path: `/tmp/look/${prefix}${String(i+1).padStart(2,"0")}.png` });
}
console.log("shots for", total, "chapters");
await browser.close();
