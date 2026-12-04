import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
await page.mouse.click(215, 650);
await page.waitForTimeout(500);
const info = await page.evaluate(() => {
  const stage = document.querySelector(".rl-stage").getBoundingClientRect();
  const cv = document.querySelector(".flow-canvas").getBoundingClientRect();
  const aur = document.querySelector(".aurora").getBoundingClientRect();
  return {
    viewport: [innerWidth, innerHeight],
    stage: [stage.x, stage.y, stage.width, stage.height].map(Math.round),
    canvas: [cv.x, cv.y, cv.width, cv.height].map(Math.round),
    aurora: [aur.x, aur.y, aur.width, aur.height].map(Math.round),
    stageBottom: Math.round(stage.bottom), vh: innerHeight,
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "/tmp/look/edge.png" });
// zoom crops of the top and bottom
await page.screenshot({ path: "/tmp/look/top.png", clip: { x: 0, y: 60, width: 430, height: 200 } });
await page.screenshot({ path: "/tmp/look/bot.png", clip: { x: 0, y: 700, width: 430, height: 200 } });
await browser.close();
