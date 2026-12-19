import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { destinations } from "./catalogue-assertions.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.TEST_URL || "http://localhost:3000/";
const dir = "outputs/portfolio/";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL, headless: true, args: ["--enable-unsafe-swiftshader"],
});
const logs = [], failures = [];
let last;
const sleep = n => new Promise(resolve => setTimeout(resolve, n));

async function open(width, height, options={}) {
  const { noGPU, ...config } = options;
  const page = await browser.newPage({ viewport:{ width,height }, reducedMotion:"no-preference", ...config });
  last = page;
  page.setDefaultTimeout(15500);
  page.on("pageerror", e => failures.push(e.message));
  page.on("response", r => {
    if (r.status()>=400 && r.url().startsWith(url)) failures.push(r.status()+" "+r.url());
  });
  if (noGPU) await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.includes("webgl") ? null : original.call(this,type,...args);
    };
  });
  assert.equal((await page.goto(url,{waitUntil:"domcontentloaded"})).status(), 200);
  if(config.javaScriptEnabled!==false) await page.locator(".tools").waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([".plate",".print .inspect img"].map(selector => document.querySelector(selector).decode()));
  });
  return page;
}

const shot = async (page,name) => {
  await page.screenshot({path:dir+name+".jpg",quality:91,timeout:14000});
};
async function checkLayout(page) {
  const values = await page.evaluate(() => {
    const links = [...document.querySelectorAll(".direct")];
    return { width:innerWidth, height:innerHeight, content:document.documentElement.scrollWidth,
      source:document.querySelector(".plate").currentSrc.split("/").pop(),
      visible:links.every(a => {
        const r=a.getBoundingClientRect();
        return r.left>=0 && r.right<=innerWidth+1 && r.height>=40 &&
          r.bottom<=document.querySelector(".front").offsetHeight+1 && a.scrollWidth<=a.clientWidth+1;
      }),
    };
  });
  logs.push(values);
  console.log(values);
  assert.ok(values.width>=values.content, "horizontal overflow");
  assert.ok(values.visible, "clipped navigation");
  assert.equal(values.source,values.width<=values.height?"breach-tall.webp":"breach.webp");
  for (const selector of [".direct",".visit"]) {
    assert.deepEqual(await page.locator(selector).evaluateAll(links=>links.map(a=>[a.href,a.target,a.rel])),
      Object.values(destinations).map(dest=>[dest,"_blank","noopener noreferrer"]));
  }
  assert.equal(await page.locator(".demo-link").getAttribute("href"), destinations.roamisle+"demo");
  assert.equal(await page.locator(".playground,.throw-star,.playable-cover,.world-map,[id^=play-]").count(),0);
}

async function go(page,id) {
  await page.locator(".browse").click();
  await page.locator('.directory[open] nav a[href="#'+id+'"]').click();
  await page.locator(".directory").waitFor({state:"hidden"});
  await page.waitForFunction(id => Math.abs(document.getElementById(id).getBoundingClientRect().top)<2 ||
    (document.documentElement.scrollHeight-innerHeight-scrollY<2 && document.getElementById(id).getBoundingClientRect().top<innerHeight/2),id);
  await sleep(220);
}
async function gesture(page) {
  const image = page.locator("#faerie .inspect");
  await image.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  const rect = await image.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  for (let step=0; step<=8; step++) {
    await cdp.send("Input.dispatchTouchEvent",{type:step?"touchMove":"touchStart",
      touchPoints:[{x:rect.x+rect.width*(.78-step*.07),y:rect.y+rect.height*.5}]});
    await sleep(30);
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await cdp.detach();
  await page.locator('#faerie .choices button:nth-child(2)[aria-pressed=true]').waitFor();
  assert.equal(await page.locator("dialog[open]").count(),0);
}
async function tour(mobile) {
  const name=mobile?"phone":"desktop";
  const page = mobile ? await open(390,844,{isMobile:true,hasTouch:true}) : await open(1440,900);
  const el=sel=>page.locator(sel);
  await checkLayout(page);
  await el(".sea[data-running=true]").waitFor();
  await el(".lights[data-running=true]").waitFor();
  await sleep(1200);
  await shot(page,name);
  if(!mobile) {
    await el(".browse").click();
    await el('.directory[open] a[href="#gridwake"]').hover();
    await sleep(750);
    await shot(page,name+"-menu");
    await page.keyboard.press("Escape");
    await el(".direct").first().hover();
    await page.waitForFunction(()=>getComputedStyle(document.querySelector(".loupe")).opacity==="1");
    await page.mouse.move(1100,695,{steps:6});
    await page.mouse.click(1000,700);
    await el(".sound").click();
    await el(".sound[aria-pressed=true]").waitFor();
    await el(".sound").click();
    await el(".sound[aria-pressed=false]").waitFor();
  }
  await page.evaluate(()=>window.scrollTo({top:document.querySelector(".front").offsetHeight*.57,behavior:"instant"}));
  await el(".sequence[data-past=true]").waitFor();
  assert.equal(await el(".sea[data-running=true]").count(),0);
  await sleep(310);
  await shot(page,name+"-lights");
  await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  await el(".sea[data-running=true]").waitFor();
  await el(".read").click();
  await page.waitForFunction(()=>Math.abs(document.getElementById("photos").getBoundingClientRect().top)<2);
  await el(".lights[data-running=true]").waitFor({state:"detached"});
  await shot(page,name+"-photo");
  await el(".print .inspect").click();
  await el("dialog[open] .picture-scale").click();
  await el('dialog[open] .picture-scale[aria-pressed=true]').waitFor();
  await page.keyboard.press("Escape");
  await go(page,"faerie");
  if (mobile) await gesture(page);
  else {
    await el("#faerie .choices button").first().focus();
    await page.keyboard.press("ArrowRight");
    await el('#faerie .choices button:nth-child(2)[aria-pressed=true]:focus').waitFor();
  }
  await el('#faerie .inspect img[src$="meadow.webp"]').waitFor();
  await sleep(600);
  await shot(page,name+"-faerie");
  await go(page,"gridwake");
  await el("#gridwake .choices button").nth(2).click();
  await el('#gridwake .inspect img[src$="docks.webp"]').waitFor();
  await sleep(600);
  await shot(page,name+"-gridwake");
  await el("#gridwake .zoom-badge").click();
  await page.keyboard.press("ArrowLeft");
  await el('dialog[open] img[src$="relay.webp"]').waitFor();
  await el('dialog[open] [aria-label="下一张"]').click();
  await el('dialog[open] img[src$="docks.webp"]').waitFor();
  await sleep(500);
  await shot(page,name+"-viewer");
  await el("dialog[open] .close").click();
  await go(page,"roamisle");
  for(const [i,time] of ["14:00","09:30","09:00"].entries()){
    await el(".days button").nth(i).click();
    await page.waitForFunction(time=>document.querySelector(".itinerary time").textContent===time,time);
  }
  await shot(page,name+"-roamisle");
  await el(".motion-toggle").click();
  await el("html[data-motion=off]").waitFor();
  await el(".nav .wordmark").click();
  await page.waitForFunction(()=>scrollY<2);
  assert.equal(await el(".front").evaluate(n=>n.inert),false);
  await page.reload();
  await el(".tools").waitFor();
  await el("html[data-motion=off]").waitFor();
  assert.equal(await el("canvas[data-running]").count(),0);
  await el(".motion-toggle").click();
  await el(".sea[data-running=true]").waitFor();
  await el(".direct").last().focus();
  await page.keyboard.press("Tab");
  await page.waitForFunction(()=>document.activeElement.matches(".print .inspect") && scrollY>=document.querySelector(".front").offsetHeight-3);
  await page.close();
  console.log(name+" navigation, gestures, lightboxes and motion passed");
}
try {
  // 暂缓高清原图下载，验证响应式首屏在慢网下也有完整的内嵌画面。
  const cold=await browser.newPage({viewport:{width:1280,height:800}});
  const blocks=[];
  await cold.route("**/breach*.webp",route=>{ blocks.push(route); });
  await cold.goto(url,{waitUntil:"domcontentloaded"});
  await cold.locator(".tools").waitFor();
  await cold.waitForFunction(()=>getComputedStyle(document.querySelector(".exposure")).backgroundImage.includes("data:image/webp"));
  await sleep(1150);
  await shot(cold,"early");
  assert.ok(blocks.length);
  for(const block of blocks) await block.continue();
  await cold.locator(".sea[data-running=true]").waitFor({timeout:45000});
  await cold.close();
  await tour(false);
  await tour(true);
  for (const [width,height,config] of [[320,568,{javaScriptEnabled:false}],[768,1024,{reducedMotion:"reduce"}],
    [844,390,{reducedMotion:"reduce"}],[1024,768,{noGPU:true}],[1920,1080,{noGPU:true}]]) {
    const page=await open(width,height,config);
    await checkLayout(page);
    if(config.javaScriptEnabled===false) assert.ok(await page.locator(".tools").isHidden());
    if(config.reducedMotion==="reduce") await page.locator("html[data-motion=off]").waitFor();
    assert.equal(await page.locator("canvas[data-running]").count(),0);
    assert.equal(await page.locator(".front").evaluate(n=>getComputedStyle(n).position),"relative");
    await page.locator(".read").click();
    if(config.javaScriptEnabled===false) {
      await page.waitForURL(/#photos$/,{waitUntil:"commit"});
      // 禁用脚本后，测试端直接轮询布局，避免依赖页面里的 requestAnimationFrame。
      const anchor=page.locator("#photos");
      for(let i=0;i<40 && Math.abs((await anchor.boundingBox()).y)>=2;i++) await sleep(50);
      assert.ok(Math.abs((await anchor.boundingBox()).y)<2);
    } else await page.waitForFunction(()=>Math.abs(document.getElementById("photos").getBoundingClientRect().top)<2);
    assert.equal(await page.locator(".print").evaluate(n=>getComputedStyle(n).opacity),"1");
    await page.close();
  }
  assert.deepEqual(failures,[]);
  console.log("Responsive, reduced motion, no JS and no WebGL checks passed");
} catch (error) {
  if(last && !last.isClosed()) await shot(last,"failure").catch(()=>{});
  console.error(failures);
  throw error;
} finally {
  await browser.close();
  await writeFile(dir+"report.json",JSON.stringify({logs,failures},null,2));
}
