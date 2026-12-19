import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { assertCatalogue, works, initialWorks, thumbs } from "./catalogue-assertions.mjs";

const output = resolve("out");
const repository = process.env.GITHUB_REPOSITORY || "LoseYoung/loseyoung-digital-islands";
const [owner, name] = repository.split("/");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ??
  (name.toLowerCase() === `${owner.toLowerCase()}.github.io` ? "" : `/${name}`);
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ||
  `https://${owner.toLowerCase()}.github.io${basePath}`).replace(/\/$/, "");

test("Pages 导出完整作品集、分享图并保留四个子站入口", async () => {
  const html = await readFile(resolve(output, "index.html"), "utf8");
  assertCatalogue(html);
  assert.ok(html.includes(`rel="canonical" href="${siteUrl}/"`), "规范链接必须使用 Pages 发布地址");
  for (const tag of ["og:image", "twitter:image"]) {
    assert.ok(html.includes(`"${tag}" content="${siteUrl}/breach.webp"`), `${tag} 分享图必须使用 Pages 发布地址`);
  }
  assert.doesNotMatch(html, /localhost:3000|portal\.example|codex-preview/);
});

test("Pages 的图片、脚本和样式均能在发布子目录中找到", async () => {
  const html = await readFile(resolve(output, "index.html"), "utf8");
  const resources = [...html.matchAll(/<(?:script|link|img)\b[^>]*\b(?:src|href)="([^"]+)"/g)]
    .filter((match) => !/rel="(?:preconnect|dns-prefetch)"/.test(match[0]))
    .map((match) => match[1].replaceAll("&amp;", "&"))
    .filter((url) => url.startsWith("/"));
  assert.ok(resources.some((url) => url.includes("/_next/")), "缺少前端构建资源");
  for (const url of resources) {
    const pathname = decodeURIComponent(new URL(url, siteUrl).pathname);
    assert.ok(pathname.startsWith(`${basePath}/`), `资源缺少子路径：${url}`);
    const file = resolve(output, `.${pathname.slice(basePath.length)}`);
    assert.ok(file.startsWith(output + "/") || file.startsWith(output + "\\"), "资源不能越出发布目录");
    await access(file);
  }
  // 其余场景在用户选择时才请求高清版。全部高清图仍须随站点发布。
  for (const filename of works) await access(resolve(output,filename));
  for (const filename of ["breach.webp", ...initialWorks, ...thumbs]) {
    assert.ok(html.includes(`${basePath}/${filename}`), `缺少作品或背景引用：${filename}`);
    await access(resolve(output, filename));
  }
  assert.ok(resources.includes(`${basePath}/mark.svg`), "站点图标缺少发布子路径");
  assert.ok(html.includes(`srcSet="${basePath}/breach-tall.webp"`) ||
    html.includes(`srcset="${basePath}/breach-tall.webp"`), "竖版封面缺少发布子路径");
  await access(resolve(output, "breach-tall.webp"));
  for (const old of ["archipelago.webp", "archipelago-portrait.webp", "nocturnes/studies.webp"]) {
    await assert.rejects(access(resolve(output, old)), { code: "ENOENT" });
  }
});

test("Pages 本地字体使用可解析的子目录资源路径", async () => {
  const html = await readFile(resolve(output, "index.html"), "utf8");
  const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)];
  const fonts = new Set();
  for (const [, stylesheet] of styles) {
    const cssUrl = new URL(stylesheet, siteUrl);
    const cssFile = resolve(output, `.${cssUrl.pathname.slice(basePath.length)}`);
    const css = await readFile(cssFile, "utf8");
    for (const [, rawUrl] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (rawUrl.startsWith("data:")) continue;
      const url = new URL(rawUrl, cssUrl);
      assert.equal(url.origin, new URL(siteUrl).origin, "字体和背景应本地托管");
      assert.ok(url.pathname.startsWith(`${basePath}/`), `CSS 资源缺少子路径：${url}`);
      await access(resolve(output, `.${url.pathname.slice(basePath.length)}`));
      if (/\.(ttf|woff2?)$/.test(url.pathname)) fonts.add(url.pathname);
    }
  }
  assert.ok(fonts.size >= 3, "中文字体、英文正体和斜体均应随站点导出");
});
