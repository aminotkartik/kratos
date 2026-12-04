import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--disable-gpu"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });

const probe = (page) => page.evaluate(() => {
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
    const r = n.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom }, clipped = false;
    let p = n.parentElement;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p);
      if (ps.overflow !== "visible" || ps.overflowX !== "visible" || ps.overflowY !== "visible") {
        const pr = p.getBoundingClientRect();
        const nl = Math.max(box.l, pr.left), nt = Math.max(box.t, pr.top), nr = Math.min(box.r, pr.right), nb = Math.min(box.b, pr.bottom);
        if (nr - nl <= 0 || nb - nt <= 0) { clipped = true; break; }
        box = { l: nl, t: nt, r: nr, b: nb };
      }
      if (p === document.querySelector(".rl-stage")) break;
      p = p.parentElement;
    }
    const lost = Math.max(r.left - box.l, r.top - box.t, box.r - r.right, box.b - r.bottom);
    const over = Math.max(stage.left - box.l, box.r - stage.right, stage.top - box.t, box.b - stage.bottom);
    if (clipped) bad.push(`CLIPPED ${n.className}:"${t.slice(0,14)}"`);
    else if (lost > 2) bad.push(`TRUNC ${n.className}:"${t.slice(0,14)}" ${Math.round(lost)}px`);
    else if (over > 2) bad.push(`OVER ${n.className}:"${t.slice(0,14)}" ${Math.round(over)}px`);
  }
  const r = document.querySelector(".rl-stage").getBoundingClientRect();
  return { box: `${Math.round(r.width)}x${Math.round(r.height)}`, ratio: +(r.width / r.height).toFixed(3), bad };
});

for (const [w, h, name] of [[390, 844, "phone"], [1440, 900, "laptop"], [1920, 1080, "hd"], [1024, 768, "4:3"]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1300);
  await page.mouse.click(w / 2, h / 2);
  await page.waitForTimeout(400);
  // NORMAL pass
  let normalBad = 0, normalBox = "";
  const total = await page.locator(".rl-progress .seg").count();
  for (let i = 1; i < total; i++) {
    await page.locator(".rl-progress .seg").nth(i).click({ force: true });
    await page.waitForTimeout(1600);
    const p = await probe(page); normalBox = p.box;
    if (p.bad.length) { normalBad += p.bad.length; console.log(`  NORMAL c${i+1}: ${p.bad.join(", ")}`); }
  }
  // CINEMA pass
  await page.locator(".rl-cinema").click({ force: true }).catch(() => {});
  await page.waitForTimeout(1400);
  const inFs = await page.evaluate(() => !!document.fullscreenElement);
  let cinemaBad = 0, cinemaBox = "";
  for (let i = 0; i < total; i++) {
    const m = await probe(page); cinemaBox = m.box;
    if (m.bad.length) { cinemaBad += m.bad.length; console.log(`  CINEMA c${i+1}: ${m.bad.join(", ")}`); }
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(1600);
  }
  console.log(`${name} ${w}x${h} | normal ${normalBox} bad=${normalBad} | cinema ${cinemaBox} fullscreen=${inFs} bad=${cinemaBad}`);
  await page.screenshot({ path: `shots/final-${name}.png` });
  await page.close();
}
await browser.close();
