import assert from "node:assert/strict";

export const destinations = {
  photos: "https://photos-island.lzy793222567.chatgpt.site/",
  faerie: "https://faerie-britain-echoes.lzy793222567.chatgpt.site/",
  gridwake: "https://digital-island-gridwake.lzy793222567.chatgpt.site/",
  roamisle: "https://roamisle.lzy793222567.chatgpt.site/",
};

export function assertCatalogue(html) {
  const document = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const text = document.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.match(document, /<html[^>]+lang="zh-CN"/);
  assert.equal([...document.matchAll(/<h1\b/g)].length, 1, "one page heading");
  for (const copy of [
    "Digital Islands", "Photos Island", "Faerie Britain Echoes", "Gridwake", "RoamIsle",
    "照片岛", "妖精国余响", "栅域余烬", "途屿",
    "Playground", "暗房显影", "林间符文", "六点瞄准", "旅行路线纸",
    "互动展厅", "LoseYoung",
  ]) assert.ok(text.includes(copy), `缺少目录内容：${copy}`);
  assert.doesNotMatch(document, /id="about"|我是 LoseYoung|照片里有我走过的地方/);
  assert.match(document, /class="[^"]*\bworld-map\b/);
  assert.match(document, /class="[^"]*\batlas-camera\b/);
  assert.doesNotMatch(document, /class="astrolabe"/);
  assert.doesNotMatch(text, /THREE ISLANDS ONLINE|把灵感，安放在|Building your site/);
  const links = [...document.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
  const pins = links.filter(link => link.match(/class="([^"]+)"/)?.[1].split(/\s+/).includes("pin"));
  assert.equal(pins.length, 4, "无脚本时保留四个岛屿锚点");
  for (const [id, url] of Object.entries(destinations)) {
    const pin = pins.find(tag => tag.includes(`data-id="${id}"`));
    assert.ok(pin?.includes(`href="#${id}"`), `海图标记没有指向对应展品：${id}`);
    const exits = links.filter(tag => tag.includes(`href="${url}"`));
    assert.ok(exits.length, `缺少岛屿入口：${url}`);
    for (const link of exits) {
      assert.match(link, /target="_blank"/);
      assert.match(link, /rel="noopener noreferrer"/);
      assert.match(link, /aria-label="[^"]*在新标签页打开"/);
    }
  }
  // data-id 是海图标记的属性，不能当作链接所指向的元素 id。
  const ids = new Set([...document.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, id] of document.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `页内链接不存在：#${id}`);
  for (const id of ["top", "islands", ...Object.keys(destinations)]) {
    assert.ok(ids.has(id), `缺少页内位置：${id}`);
  }
  assert.match(document, /class="tools"[^>]*hidden/);
  assert.doesNotMatch(document, /data-reveal-state="pending"/, "脚本运行前内容必须可见");
  for (const [, contents] of document.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    assert.doesNotMatch(contents, /<button\b/, "实验按钮不能嵌套在外链中");
  }
  assert.equal([...document.matchAll(/class="cover-launch"[^>]*hidden/g)].length, 4, "无脚本时隐藏四个实验按钮，保留入口");
  assert.match(document, /id="play-roamisle"/);
  assert.match(document, /class="star-skipping"[^>]*hidden/);
}
