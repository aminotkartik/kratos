import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const browser = await chromium.launch({ executablePath: exe,
  args: [...chromiumPkg.args, "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl"],
  env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" } });
const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
const logs = [];
page.on("console", m => logs.push(m.text()));
await page.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const host = document.querySelector(".rl-stage");
  const cv = document.querySelector(".flow-canvas");
  return {
    webglSupported: !!document.createElement("canvas").getContext("webgl"),
    hostClasses: host?.className,
    canvasSize: cv ? [cv.width, cv.height] : null,
    canvasOpacity: cv ? getComputedStyle(cv).opacity : null,
  };
});
console.log(JSON.stringify(info, null, 2));
console.log("console:", logs.slice(0, 5));
await browser.close();
