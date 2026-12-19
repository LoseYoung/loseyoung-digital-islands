import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const runtimeRequire = createRequire(import.meta.url);
const { chromium } = runtimeRequire(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs/promises';
const testUrl = process.env.TEST_URL || 'http://localhost:3000/';
await fs.mkdir('outputs', { recursive: true });
(async () => {
 const browser = await chromium.launch({ headless: true, channel: process.env.CHROME_CHANNEL });
 const result = { cases: [], errors: [] };
 try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' });
  const page = await context.newPage(); page.on('pageerror', e => result.errors.push(e.message));
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.motion === 'on');
  await page.waitForFunction(() => document.querySelector('.scene[data-active=true] img').naturalWidth > 0);
  const animations = () => page.evaluate(() => ['.beacon i', '.moon-haze', '.sea-glimmer', '.fog'].map(s => {
    const element = document.querySelector(s);
    const css = getComputedStyle(element);
    return [s, css.animationName, css.opacity, css.transform];
  }));
  const before = await animations();
  await page.waitForFunction(samples => samples.every(([selector, , opacity, transform]) => {
    const css = getComputedStyle(document.querySelector(selector));
    return css.opacity !== opacity || css.transform !== transform;
  }), before, {timeout: 10000});
  const after = await animations();
  for (const [i, [selector, name]] of after.entries()) {
    assert.notEqual(name, 'none', selector + ' must animate');
    assert.notDeepEqual(after[i], before[i], selector + ' must change over time');
  }
  await page.screenshot({path: 'outputs/motion-desktop.png'});
  result.cases.push('Beacon, moonlight, reflected light and horizon animate while idle');
  await page.locator('.lunar-switch').click();
  assert.equal(await page.locator('.stop[aria-current]').getAttribute('href'),'#faerie');
  await page.keyboard.press('ArrowLeft');
  await page.waitForSelector('.scene[data-scene=photos][data-active=true]');
  const track = await page.locator('.stops').boundingBox();
  await page.mouse.move(track.x+track.width*.125, track.y+track.height*.55);
  await page.mouse.down();
  await page.mouse.move(track.x+track.width*.62,track.y+track.height*.3,{steps:10});
  await page.mouse.up();
  assert.equal(await page.locator('.stop[aria-current]').getAttribute('href'),'#gridwake');
  await page.locator('.stop[href="#photos"]').click();
  await page.locator('.sound').click();
  await page.waitForSelector('.sound[aria-pressed=true]');
  await page.locator('.sound').click();
  await page.waitForSelector('.sound[aria-pressed=false]');
  await page.getByRole('button',{name:'上一座岛屿'}).click();
  await page.waitForSelector('.scene[data-scene=roamisle][data-active=true]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('.scene[data-scene=photos][data-active=true]');
  for (const id of ['photos', 'faerie', 'gridwake', 'roamisle']) {
    const stop = page.locator('.stop[href="#' + id + '"]');
    await stop.click();
    assert.equal(await stop.getAttribute('aria-current'), 'true');
    assert.equal(await page.locator('.scene[data-active=true]').getAttribute('data-scene'), id);
    assert.equal(await page.locator('.sail').getAttribute('href'), await page.locator('#' + id + ' .island-caption').getAttribute('href'));
    await page.locator('.sample').click();
    const play = page.locator('#play-' + id);
    await play.waitFor();
    await play.locator('.cover-engine > *').first().waitFor({state:'attached'});
    assert.ok(await play.evaluate(el => el.getBoundingClientRect().top >= document.querySelector('.masthead').offsetHeight - 1));
    await play.getByRole('button', {name:/收起/}).click();
    await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}));
    assert.ok((await page.locator('.sample').innerText()).includes('继续'));
  }
  result.cases.push('Optional sound, arrows, wraparound, four scene links, inline launches and resume cues');
  await page.locator('.view-toggle').click();
  await page.waitForSelector('.hero[data-quiet=true]');
  assert.ok(await page.locator('.exhibit').evaluate(el => el.inert));
  await page.keyboard.press('Escape');
  await page.waitForSelector('.hero[data-quiet=false]');
  await page.getByRole('button',{name:'打开导航'}).click();
  await page.locator('nav a[href="#islands"]').click();
  await page.waitForFunction(() => document.getElementById('islands').getBoundingClientRect().top < 120);
  assert.equal(await page.locator('nav').isVisible(),false);
  assert.equal(await page.locator('#about').count(),0);
  await page.locator('.top-link').click();
  await page.waitForFunction(() => scrollY < 1);
  result.cases.push('Viewing mode, Escape, gallery navigation and back to top work');
  await page.getByRole('button',{name:'暂停页面动效'}).click();
  await page.waitForFunction(()=>document.documentElement.dataset.motion==='off');
  assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);
  assert.equal(await page.locator('[data-reveal-state="pending"]').count(),0);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.motion==='off');
  result.cases.push('Pause stops every animation, reveals all content and persists after reload');
  await page.getByRole('button',{name:'开启页面动效'}).click();await page.waitForFunction(()=>document.documentElement.dataset.motion==='on');
  await context.close();
  // Development CSS is injected by Vite JavaScript; check script delays against a production build.
  if (process.env.TEST_PRODUCTION === 'true') {
  const delayed = await browser.newContext({reducedMotion:'no-preference'});
  const dp = await delayed.newPage();
  await dp.route('**/*.js', route => route.abort());
  await dp.goto(testUrl, {waitUntil:'domcontentloaded'});
  await dp.waitForTimeout(2800);
  assert.ok(await dp.evaluate(()=>document.getAnimations().some(a=>a.playState==='running' && a.animationName==='water-drift')));
  assert.equal(await dp.evaluate(()=>document.documentElement.dataset.motion),undefined);
  result.cases.push('Background CSS animates even while JavaScript is unavailable or still loading');
  await delayed.close();
  }
  const reduced=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'});
  const rp=await reduced.newPage();await rp.goto(testUrl,{waitUntil:'domcontentloaded'});
  await rp.waitForFunction(()=>document.documentElement.dataset.motion==='off');
  assert.equal(await rp.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);
  await rp.getByRole('button',{name:'开启页面动效'}).click();await rp.waitForFunction(()=>document.documentElement.dataset.motion==='on');
  assert.ok(await rp.evaluate(()=>document.getAnimations().some(a=>a.playState==='running'&&a.animationName==='water-drift')));
  result.cases.push('Reduced-motion system preference is respected; explicit opt-in can enable motion');
  await reduced.close();
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const mp=await mobile.newPage();await mp.goto(testUrl,{waitUntil:'domcontentloaded'});await mp.waitForFunction(()=>document.documentElement.dataset.motion==='on');await mp.waitForTimeout(2500);
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.ok(await mp.evaluate(()=>document.getAnimations().some(a=>a.playState==='running'&&a.animationName==='water-drift')));
  await mp.screenshot({path:'outputs/motion-mobile.png',fullPage:true});
  const cdp = await mobile.newCDPSession(mp);
  // Space touch samples like an actual swipe. A zero-duration synthetic fling
  // can suppress the following tap in Chromium.
  for (let i = 0; i <= 14; i++) {
    const type = i === 0 ? 'touchStart' : i === 14 ? 'touchEnd' : 'touchMove';
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints: i === 14 ? [] : [{x:288 - i * 15,y:320}]});
    await mp.waitForTimeout(i === 13 ? 155 : 24);
  }
  await mp.waitForSelector('.scene[data-scene=faerie][data-active=true]');
  await mp.waitForFunction(() => document.querySelector('.tide').getBoundingClientRect().bottom >= document.querySelector('.hero').getBoundingClientRect().bottom - 2);
  await mp.waitForFunction(() => getComputedStyle(document.querySelector('.scene[data-scene=faerie]')).opacity === '1');
  await mp.getByRole('button',{name:'打开导航'}).tap();
  await mp.locator('nav a[href="#islands"]').tap();
  await mp.waitForFunction(() => document.getElementById('islands').getBoundingClientRect().top < 95);
  assert.equal(await mp.locator('nav').isVisible(),false);
  await mp.getByRole('button',{name:'暂停页面动效'}).tap();await mp.waitForFunction(()=>document.documentElement.dataset.motion==='off');
  result.cases.push('Mobile preserves continuous background motion, fits viewport and supports touch pause');
  await mobile.close();
  const nojs=await browser.newContext({javaScriptEnabled:false});const np=await nojs.newPage();await np.goto(testUrl,{waitUntil:'domcontentloaded'});
  assert.ok(await np.getByRole('heading',{name:'Island Playground'}).isVisible());await np.waitForTimeout(2800);assert.equal(await np.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);await nojs.close();
  result.cases.push('Catalogue remains readable without JavaScript');
  assert.deepEqual(result.errors,[]);
  await fs.writeFile('outputs/motion-verification.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
