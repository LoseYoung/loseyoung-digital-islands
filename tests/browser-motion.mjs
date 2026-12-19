import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { destinations } from "./catalogue-assertions.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const testUrl = process.env.TEST_URL || "http://localhost:3000/";
const result = { cases: [], errors: [] };
const islands = Object.keys(destinations);
const pin = (page, id) => page.locator(`.pin[data-id="${id}"]`);
const desktop = { width: 1440, height: 960 };

await mkdir("outputs", { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.CHROME_CHANNEL });

async function openPage(options = {}, blockScripts = false) {
  const page = await browser.newPage({ viewport: desktop, reducedMotion: "no-preference", ...options });
  page.on("pageerror", error => result.errors.push(error.message));
  if (blockScripts) await page.route(/\.js(?:\?|$)/, route => route.abort());
  await page.goto(testUrl, { waitUntil: "domcontentloaded" });
  const image = await page.locator('.world-map img[src$="/archipelago.webp"]').evaluate(async img => {
    await img.decode();
    return img.currentSrc;
  });
  assert.ok(image.endsWith(options.isMobile ? "/archipelago-portrait.webp" : "/archipelago.webp"), image);
  assert.equal(await page.locator(".pin").count(), 4);
  assert.equal(await page.locator("#about").count(), 0);
  return page;
}

async function animating(page) {
  await page.waitForFunction(() => document.documentElement.dataset.motion === "on");
  // 软件渲染环境可能只有静态图。支持 WebGL 时还要确认海面真正启动。
  const supportsGL = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
  if (supportsGL) await page.waitForSelector('.world-map canvas[data-running="true"]');
  await page.waitForFunction(() => document.querySelector(".world-map").getAnimations({ subtree: true })
    .some(a => a.playState === "running" && a.effect.getTiming().iterations === Infinity));
}

async function paused(page) {
  await page.waitForFunction(() => document.documentElement.dataset.motion === "off");
  await page.waitForSelector('.world-map canvas[data-running="true"]', { state: "detached" });
  assert.equal(await page.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length), 0);
  assert.equal(await page.locator('[data-reveal-state="pending"]').count(), 0);
}

async function position(page) {
  return page.locator(".atlas-camera").evaluate(async element => {
    // 等待本次镜头推拉的有限过渡，忽略海雾等循环动画。
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const transitions = element.getAnimations().filter(a => Number.isFinite(a.effect.getTiming().iterations));
    await Promise.allSettled(transitions.map(a => a.finished));
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });
}

async function destination(page, id) {
  const sail = page.locator(".landfall .sail");
  await page.locator(`.landfall .sail[href="${destinations[id]}"]`).waitFor();
  assert.equal(await sail.getAttribute("href"), destinations[id]);
  assert.equal(await sail.getAttribute("target"), "_blank");
  assert.equal(await sail.getAttribute("rel"), "noopener noreferrer");
  assert.equal(await page.locator(`#${id} .island-caption`).getAttribute("href"), destinations[id]);
}

async function verifyZoom(page) {
  const start = await position(page);
  await page.locator(".zoom-in").click();
  const close = await position(page);
  assert.ok(close.width > start.width, "放大按钮没有改变海图比例");

  // 只从可拖动海面开始，避免误点岛屿或导航。
  const [x, y] = await page.locator(".world-map").evaluate(map => {
    for (let y = innerHeight * .42; y < innerHeight * .85; y += 16) {
      for (let x = innerWidth * .4; x < innerWidth * .85; x += 16) {
        const node = document.elementFromPoint(x, y);
        if (map.contains(node) && !node.closest("a, button")) return [x, y];
      }
    }
    throw new Error("没有找到可拖动的海面");
  });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y + 30, { steps: 8 });
  await page.mouse.up();
  const panned = await position(page);
  assert.ok(Math.abs(panned.x - close.x) > 10, "拖动未移动海图");
  await page.locator(".zoom-out").click();
  assert.ok((await position(page)).width < close.width);
  await page.locator(".zoom-in").click();
  await page.locator(".reset-map").click();
  const home = await position(page);
  for (const axis of ["x", "y", "width", "height"]) assert.ok(Math.abs(home[axis] - start[axis]) < 1, axis);
}

async function verifyDesktop() {
  const page = await openPage();
  await animating(page);
  const firstFrame = await page.locator(".beacon i, .wisp, .spire").evaluateAll(nodes => nodes.map(node => {
    const { opacity, transform, filter } = getComputedStyle(node);
    return [opacity, transform, filter];
  }));
  await page.waitForFunction(samples => [...document.querySelectorAll(".beacon i, .wisp, .spire")].some((node, i) => {
    const { opacity, transform, filter } = getComputedStyle(node);
    return opacity !== samples[i][0] || transform !== samples[i][1] || filter !== samples[i][2];
  }), firstFrame);
  await page.screenshot({ path: "outputs/motion-desktop.png" });
  await verifyZoom(page);
  await page.locator(".clear-view").click();
  await page.locator(".hero[data-quiet=true]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".hero[data-quiet=false]").waitFor();
  result.cases.push("Animated map loads, zooms, pans and resets");
  const sound = page.locator(".sound");
  assert.equal(await sound.getAttribute("aria-pressed"), "false");
  await sound.click();
  await page.waitForSelector('.sound[aria-pressed="true"]');
  await sound.click();
  await page.waitForSelector('.sound[aria-pressed="false"]');

  const overview = await position(page);
  await pin(page, "photos").focus();
  await page.keyboard.press("Enter");
  await destination(page, "photos");
  assert.ok((await position(page)).width > overview.width, "进入岛屿应推近镜头");
  await page.keyboard.press("ArrowLeft");
  await destination(page, "roamisle");
  await page.keyboard.press("ArrowRight");
  await destination(page, "photos");
  await page.locator(".go-next").click();
  await destination(page, "faerie");
  await page.keyboard.press("Escape");
  await page.locator(".landfall").waitFor({ state: "hidden" });
  result.cases.push("Sound, keyboard selection, wraparound, next island and Escape work");

  await page.locator(".menu").click();
  await page.locator(".directory nav a").filter({ hasText: "栅域余烬" }).click();
  await page.locator(".directory").waitFor({ state: "hidden" });
  await destination(page, "gridwake");
  await page.locator(".back-map").click();
  await page.locator(".landfall").waitFor({ state: "hidden" });

  for (const id of islands) {
    await position(page);
    await pin(page, id).click();
    await destination(page, id);
    await page.locator(".landfall .sample").click();
    const play = page.locator("#play-" + id);
    await play.waitFor();
    await play.locator(".cover-engine > *").first().waitFor({ state: "attached" });
    assert.ok(await play.evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.top >= -1 && box.top < innerHeight && box.bottom > 0;
    }), id + " 试玩区未滚入视口");
    await play.getByRole("button", { name: /收起/ }).click();
    await play.waitFor({ state: "hidden" });
    assert.match(await page.locator("#" + id + " .cover-launch").innerText(), /继续/);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    if (await page.locator(".landfall").isVisible()) await page.locator(".back-map").click();
  }
  await page.locator('.hero a[href="#islands"]:visible').first().click();
  await page.waitForFunction(() => document.getElementById("islands").getBoundingClientRect().top < 125);
  await page.locator(".top-link").click();
  await page.waitForFunction(() => scrollY < 1);
  result.cases.push("Directory, all four destinations, inline launches, resume controls and gallery navigation work");

  await page.locator(".motion-toggle").click();
  await paused(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await paused(page);
  await page.locator(".motion-toggle").click();
  await animating(page);
  result.cases.push("Pause stops the ocean and animations, persists after reload and can be reversed");
  await page.close();
}

async function verifyMobile() {
  const page = await openPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await animating(page);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: "outputs/motion-mobile.png", fullPage: true });
  for (const id of islands) {
    const marker = pin(page, id);
    const box = await marker.boundingBox();
    assert.ok(box && box.x + box.width / 2 > 0 && box.x + box.width / 2 < 390, id + " 超出手机可视区域");
    await marker.tap();
    await destination(page, id);
    await page.locator(".back-map").tap();
    await page.locator(".landfall").waitFor({ state: "hidden" });
    await position(page);
  }
  // 直接点城堡，快速横甩，再用第一次轻触返回。不要依赖第二次轻触清除浏览器惯性。
  await page.touchscreen.tap(275,273);
  await destination(page, "faerie");
  const input = await page.context().newCDPSession(page);
  for (const [type,x] of [["touchStart",298],["touchMove",218],["touchMove",123],["touchEnd",null]]) {
    await input.send("Input.dispatchTouchEvent", { type, touchPoints: x ? [{ x, y:280 }] : [] });
  }
  await destination(page, "gridwake");
  await input.detach();
  await page.locator(".back-map").tap();
  await page.locator(".landfall").waitFor({ state:"hidden" });
  await page.locator(".motion-toggle").tap();
  await paused(page);
  result.cases.push("Mobile fits the viewport and supports selecting all four landmarks, returning and pausing");
  await page.close();
}

async function verifyFallbacks() {
  const reduced = await openPage({ reducedMotion: "reduce" });
  await paused(reduced);
  await pin(reduced, "photos").click();
  await destination(reduced, "photos");
  await reduced.keyboard.press("Escape");
  await reduced.locator(".motion-toggle").click();
  await animating(reduced);
  result.cases.push("Reduced-motion preference allows map navigation and explicit opt-in");
  await reduced.close();

  // 开发模式由 Vite 脚本注入样式，只有生产构建才能检查延迟加载的样式回退。
  if (process.env.TEST_PRODUCTION === "true") {
    const delayed = await openPage({}, true);
    assert.equal(await delayed.evaluate(() => document.documentElement.dataset.motion), undefined);
    assert.ok(await delayed.evaluate(() => document.querySelector(".world-map").getAnimations({ subtree: true })
      .some(a => a.playState === "running" && a.effect.getTiming().iterations === Infinity)));
    assert.equal(await delayed.locator(".tools").isVisible(), false);
    result.cases.push("CSS animation and the complete map remain available before hydration");
    await delayed.close();
  }
  const nojs = await openPage({ javaScriptEnabled: false });
  assert.ok(await nojs.getByRole("heading", { name: /Playground/i }).isVisible());
  assert.equal(await nojs.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length), 0);
  assert.equal(await nojs.locator(".cover-launch:visible").count(), 0);
  for (const id of islands) {
    assert.ok(await pin(nojs, id).isVisible());
    assert.equal(await pin(nojs, id).getAttribute("href"), "#" + id);
    const exit = nojs.locator("#" + id + " .island-caption");
    assert.ok(await exit.isVisible());
    assert.equal(await exit.getAttribute("href"), destinations[id]);
  }
  await pin(nojs, "gridwake").click();
  await nojs.waitForURL(/#gridwake$/);
  result.cases.push("Without scripts, anchors reach the gallery and every external destination remains available");
  await nojs.close();
}

try {
  await verifyDesktop();
  await verifyMobile();
  await verifyFallbacks();
  assert.deepEqual(result.errors, []);
  await writeFile("outputs/motion-verification.json", JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
