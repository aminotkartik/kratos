import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
import { mkdirSync } from "node:fs";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
mkdirSync("/tmp/sweep", { recursive: true });
const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.mouse.click(215, 650);
await page.waitForTimeout(600);
await page.locator(".rl-progress .seg").nth(1).click({ force: true });
// capture the sweep as it crosses
for (const ms of [140, 280, 420, 600]) {
  await page.waitForTimeout(ms === 140 ? 140 : ms - 140);
  await page.screenshot({ path: `/tmp/sweep/t${ms}.png` });
}
await browser.close();
console.log("sweep captured");
