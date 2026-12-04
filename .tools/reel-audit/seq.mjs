import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1400);

const segs = await page.locator(".rl-progress .seg").count();
console.log("segments in progress bar:", segs);

// walk the whole sequence
await page.mouse.click(195, 600);
await page.waitForTimeout(500);
const total = await page.locator(".rl-progress .seg").count();
const chips = [];
for (let i = 0; i < total; i++) {
  await page.locator(".rl-progress .seg").nth(i).click({ force: true });
  await page.waitForTimeout(900);
  chips.push(await page.locator(".rl-chip").innerText());
}
console.log("chapter count:", total);
console.log("chips:", JSON.stringify(chips));

// last chapter: does the Next button become Replay, and does it restart?
await page.locator(".rl-progress .seg").nth(total - 1).click({ force: true });
await page.waitForTimeout(700);
console.log("last-chapter next label:", await page.locator(".rl-next span").innerText());
await page.locator(".rl-next").click({ force: true });
await page.waitForTimeout(900);
const idxAfter = await page.evaluate(() => {
  const cur = document.querySelector(".rl-progress .seg.cur");
  const all = [...document.querySelectorAll(".rl-progress .seg")];
  return all.indexOf(cur);
});
console.log("chapter index after Replay:", idxAfter, "(expect 0)");
const chipAfter = await page.locator(".rl-chip").innerText();
console.log("chip after replay:", chipAfter);
console.log("duration label:", await page.evaluate(() => document.body.innerText.match(/\d+ chapters[^\n]*/)?.[0] ?? "n/a"));
await browser.close();
