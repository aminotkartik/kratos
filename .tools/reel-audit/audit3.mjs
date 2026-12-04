import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });

const [w, h, tag] = process.argv.slice(2);
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(1300);
await page.mouse.click(+w / 2, +h / 2);
await page.waitForTimeout(500);
const total = await page.locator(".rl-progress .seg").count();

// visible rect = intersection of element rect and every clipping ancestor
const probe = () => page.evaluate(() => {
  const stage = document.querySelector(".rl-stage").getBoundingClientRect();
  const bad = [];
  const walk = document.createTreeWalker(document.querySelector(".rl-stage"), NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = walk.nextNode())) {
    const t = (n.childNodes.length === 1 && n.firstChild?.nodeType === 3) ? n.textContent.trim() : "";
    if (!t || t.length < 2) continue;
    const s = getComputedStyle(n);
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05) continue;
    if (s.color === "rgba(0, 0, 0, 0)" || s.webkitTextFillColor === "rgba(0, 0, 0, 0)") continue;
    let r = n.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    if (!r.width || !r.height) continue;
    // clip against ancestors
    let p = n.parentElement, clipped = false;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p);
      if (ps.overflow !== "visible" || ps.overflowX !== "visible" || ps.overflowY !== "visible") {
        const pr = p.getBoundingClientRect();
        const nl = Math.max(box.l, pr.left), nt = Math.max(box.t, pr.top);
        const nr = Math.min(box.r, pr.right), nb = Math.min(box.b, pr.bottom);
        if (nr - nl <= 0 || nb - nt <= 0) { clipped = true; break; }
        box = { l: nl, t: nt, r: nr, b: nb };
      }
      if (p === document.querySelector(".rl-stage")) break;
      p = p.parentElement;
    }
    if (clipped) { bad.push(`${(n.className||"?").toString().slice(0,18)}|"${t.slice(0,20)}"|FULLY CLIPPED`); continue; }
    const over = Math.max(stage.left - box.l, box.r - stage.right, stage.top - box.t, box.b - stage.bottom);
    // partial clipping: the visible box is smaller than the text's own box
    const lost = Math.round(Math.max(r.left - box.l, r.top - box.t, box.r - r.right, box.b - r.bottom));
    if (over > 2 || lost > 2) bad.push(`${(n.className||"?").toString().slice(0,18)}|"${t.slice(0,20)}"|${lost > 2 ? "CLIPPED " + lost + "px" : "over " + Math.round(over) + "px"}`);
  }
  return bad;
});

for (let i = 1; i < total; i++) {
  await page.locator(".rl-progress .seg").nth(i).click({ force: true });
  await page.waitForTimeout(1900);
  const bad = await probe();
  if (bad.length) console.log(`c${String(i+1).padStart(2,"0")} [${tag}] ${bad.join(" · ")}`);
  await page.screenshot({ path: `shots/${tag}-c${String(i+1).padStart(2,"0")}.png` });
}
console.log(tag, "done");
await browser.close();
