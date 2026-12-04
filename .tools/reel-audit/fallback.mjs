import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });

// 1. WebGL disabled entirely -> the CSS arcs must carry the field
const ctx = await browser.newContext({ viewport: { width: 430, height: 932 } });
await ctx.addInitScript(() => {
  HTMLCanvasElement.prototype.getContext = function () { return null; };
});
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(2200);
console.log("no-webgl fallback:", JSON.stringify(await page.evaluate(() => ({
  host: document.querySelector(".rl-stage")?.className,
  canvasOpacity: getComputedStyle(document.querySelector(".flow-canvas")).opacity,
  arcCount: document.querySelectorAll(".aurora-band i").length,
}))));
await page.screenshot({ path: "/tmp/look/fallback.png" });
await browser.close();
