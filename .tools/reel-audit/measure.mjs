import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.mouse.click(215, 650);
await page.waitForTimeout(400);
for (const [idx, sel, label] of [[3, [".phrase", ".phrase-kicker", ".player", ".plays", ".rel-card"], "phrase"], [4, [".war-side", ".war-line", ".war-cards", ".war-times"], "war"]]) {
  await page.keyboard.press(" ");
  await page.locator(".rl-progress .seg").nth(idx).click({ force: true });
  await page.waitForTimeout(150);
  await page.keyboard.press(" ");
  await page.waitForTimeout(2600);
  const r = await page.evaluate((sels) => {
    const st = document.querySelector(".rl-stage").getBoundingClientRect();
    const out = { stage: [Math.round(st.top), Math.round(st.bottom)] };
    for (const s of sels) {
      const e = document.querySelector(s);
      if (!e) { out[s] = "absent"; continue; }
      const b = e.getBoundingClientRect();
      out[s] = { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height) };
    }
    return out;
  }, sel);
  console.log(label, JSON.stringify(r));
  await page.keyboard.press(" ");
  await page.waitForTimeout(100);
}
await browser.close();
