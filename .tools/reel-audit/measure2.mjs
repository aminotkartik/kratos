import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.mouse.click(215, 650); await page.waitForTimeout(400);
await page.keyboard.press(" ");
await page.locator(".rl-progress .seg").nth(3).click({ force: true });
await page.waitForTimeout(150);
const r = await page.evaluate(() => {
  const st = document.querySelector(".rl-stage").getBoundingClientRect();
  const cs = getComputedStyle(document.documentElement);
  const out = { stage: [Math.round(st.top), Math.round(st.bottom)] };
  for (const s of [".phrase-kicker", ".player", ".player-art", ".player-info", ".lyric-line", ".plays", ".plays-num", ".plays-lab"]) {
    const e = document.querySelector(s);
    if (!e) { out[s] = "absent"; continue; }
    const b = e.getBoundingClientRect();
    out[s] = { h: Math.round(b.height), fs: getComputedStyle(e).fontSize, top: Math.round(b.top) };
  }
  return out;
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
