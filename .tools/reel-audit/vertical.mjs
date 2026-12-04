/* Stricter than audit3: samples each chapter at several moments and flags any
   visible text whose box leaves the 9:16 frame vertically — the class of bug
   where a centred block is pulled above the top edge by a stale translate. */
import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });

const [w, h] = (process.argv[2] ?? "430x932").split("x").map(Number);
const page = await browser.newPage({ viewport: { width: w, height: h } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.mouse.click(w / 2, h * 0.7);
await page.waitForTimeout(400);
await page.keyboard.press(" ");            // pause so the clock cannot drift
const n = await page.locator(".rl-progress .seg").count();
let issues = 0;
for (let i = 0; i < n; i++) {
  await page.locator(".rl-progress .seg").nth(i).click({ force: true });
  await page.waitForTimeout(120);
  await page.keyboard.press(" ");          // resume this chapter from its start
  for (const t of [200, 900, 1800, 2700, 3400]) {
    await page.waitForTimeout(t === 200 ? 200 : 700);
    const found = await page.evaluate(() => {
      const st = document.querySelector(".rl-stage").getBoundingClientRect();
      const bad = [];
      const walk = document.createTreeWalker(document.querySelector(".rl-stage"), NodeFilter.SHOW_ELEMENT);
      let n2;
      while ((n2 = walk.nextNode())) {
        const txt = (n2.childNodes.length === 1 && n2.firstChild?.nodeType === 3) ? n2.textContent.trim() : "";
        if (!txt || txt.length < 2) continue;
        const cs = getComputedStyle(n2);
        if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.08) continue;
        if (cs.color === "rgba(0, 0, 0, 0)") continue;
        const b = n2.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        const above = Math.round(st.top - b.top);
        const below = Math.round(b.bottom - st.bottom);
        if (above > 2 || below > 2) bad.push(`${String(n2.className).slice(0,18)}:"${txt.slice(0,16)}" ${above > 2 ? "above " + above : "below " + below}px`);
      }
      return bad;
    });
    if (found.length) {
      issues += found.length;
      const chip = await page.locator(".rl-chip").innerText();
      for (const f of found) console.log(`c${i + 1} [${chip}] ${f}`);
    }
  }
  // park on the next chip boundary for the next loop
  await page.keyboard.press(" ");
}
console.log(issues === 0 ? "vertical: clean" : `vertical: ${issues} issue(s)`);
await browser.close();
