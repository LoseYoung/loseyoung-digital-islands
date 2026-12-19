import assert from "node:assert/strict";

export const destinations = {
  photos: "https://photos-island.lzy793222567.chatgpt.site/",
  faerie: "https://faerie-britain-echoes.lzy793222567.chatgpt.site/",
  gridwake: "https://digital-island-gridwake.lzy793222567.chatgpt.site/",
  roamisle: "https://roamisle.lzy793222567.chatgpt.site/",
};

export const works = [
  "tokyo.webp", "forest.webp", "meadow.webp", "court.webp",
  "echo.webp", "relay.webp", "docks.webp", "garden.webp", "river.jpg",
].map(file => "works/" + file);
export const initialWorks = ["works/tokyo.webp","works/forest.webp","works/echo.webp","works/river.jpg"];
export const thumbs = works.map(file=>file.replace("works/","thumbs/").replace(".jpg",".webp"));

export function assertCatalogue(html) {
  const document = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const text = document.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, "")
    .replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/gi, "")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.match(document, /<html[^>]+lang="zh-CN"/);
  assert.equal([...document.matchAll(/<h1\b/g)].length, 1, "one page heading");
  for (const copy of [
    "Digital Islands", "Photos Island", "Faerie Britain Echoes", "Gridwake", "RoamIsle",
    "数字岛屿", "照片岛", "妖精国余响", "栅域余烬", "途屿", "LoseYoung",
    "东京塔", "巡礼", "并肩作战", "阳朔三日", "遇龙河",
  ]) assert.ok(text.includes(copy), `缺少目录内容：${copy}`);
  assert.doesNotMatch(document, /id="about"|我是 LoseYoung|照片里有我走过的地方/);
  assert.doesNotMatch(document, /world-map|atlas-camera|astrolabe|archipelago(?:-portrait)?\.webp/);
  assert.doesNotMatch(document, /cover-launch|playable-cover|id="play-|throw-star|star-skipping|playground|互动展厅|试玩|暗房显影|林间符文|六点瞄准|旅行路线纸|摘一颗星/i);
  assert.doesNotMatch(text, /THREE ISLANDS ONLINE|把灵感，安放在|Building your site/);
  const links = [...document.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
  const directory = document.match(/<dialog\b[^>]*class="directory"[^>]*>[\s\S]*?<\/dialog>/)?.[0] ?? "";
  assert.ok(links.some(link => link.includes('href="#photos"') && link.includes('class="read"')));
  for (const [id, url] of Object.entries(destinations)) {
    assert.ok(directory.includes(`href="#${id}"`), `作品目录缺少锚点：${id}`);
    const exits = links.filter(tag => tag.includes(`href="${url}"`));
    for (const kind of ["direct", "visit"]) {
      assert.ok(exits.some(tag => tag.includes(`class="${kind}"`) && !/\s(?:hidden|inert)\b/.test(tag)),
        `禁用脚本后首屏和对应章节均需提供入口：${id} / ${kind}`);
    }
    for (const link of exits) {
      assert.match(link, /aria-label="[^"]*在新标签页打开"/);
    }
  }
  assert.ok(links.some(link => link.includes(`href="${destinations.roamisle}demo"`)), "旅行示例入口缺失");
  for (const link of links.filter(tag => /href="https?:/.test(tag))) {
    assert.match(link, /href="https:\/\//);
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
  }
  const ids = new Set([...document.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, id] of document.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `页内链接不存在：#${id}`);
  for (const id of ["home", ...Object.keys(destinations)]) {
    assert.ok(ids.has(id), `缺少页内位置：${id}`);
  }
  assert.match(document, /class="tools"[^>]*hidden/);
  assert.equal([...document.matchAll(/class="choices"[^>]*hidden/g)].length, 2);
  assert.equal([...document.matchAll(/<button\b[^>]*class="inspect"[^>]*disabled/g)].length, 3,
    "脚本运行前可见摄影和游戏场景，禁用依赖脚本的放大按钮");
  assert.match(document, /class="days"[^>]*hidden/);
  assert.doesNotMatch(document, /data-reveal-state="pending"/, "脚本运行前内容必须可见");
  for (const [, contents] of document.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    assert.doesNotMatch(contents, /<button\b/, "按钮不能嵌套在链接中");
  }
}
