import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
const exe = await chromiumPkg.executablePath();
const b = await chromium.launch({executablePath: exe, args:[...chromiumPkg.args,"--no-sandbox","--disable-gpu"], env:{...process.env, LD_LIBRARY_PATH:"/tmp/libnss/lib"}});
const p = await b.newPage({viewport:{width:+(process.env.W??720),height:+(process.env.H??1280)}});
await p.goto("http://127.0.0.1:5199/",{waitUntil:"networkidle"});
await p.waitForTimeout(1000);
await p.mouse.click(360,640);
await p.waitForTimeout(400);
await p.evaluate((n)=>document.querySelectorAll(".rl-progress .seg")[n].click(), +(process.env.SEG??1));
await p.waitForTimeout(+(process.env.AT??2200));
await p.keyboard.press(" ");
await p.waitForTimeout(150);
const SELS = (process.env.SEL||".stat-label").split(";");
console.log(JSON.stringify(await p.evaluate((sel)=>{
  const out = {};
  for (const s of sel){
    out[s] = [...document.querySelectorAll(s)].slice(0,4).map(e=>{
      const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
      return {cls:e.className, text:e.textContent.slice(0,40), r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], fs:cs.fontSize, ws:cs.whiteSpace, ov:cs.overflow, op:cs.opacity};
    });
  }
  return out;
}, SELS), null, 1));
await b.close();
