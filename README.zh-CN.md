<p align="center">
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/main"><kbd>English</kbd></a>
  ·
  <strong><kbd>简体中文</kbd></strong>
  ·
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/doc-ja"><kbd>日本語</kbd></a>
</p>

# LoseYoung · 数字岛屿

> Somewhere Between Real and Imagined

数字岛屿是 LoseYoung 的作品主页，收录摄影、两款网页游戏和多人旅行规划工具。

[打开 Sites 主页](https://loseyoung-digital-islands.lzy793222567.chatgpt.site/) · [查看 GitHub Pages](https://loseyoung.github.io/loseyoung-digital-islands/)

## 交互版本 · IJ-02

鲸跃出深蓝的海面。向下滚动，水花散成光点，画面过渡到摄影作品《东京塔》。首屏可直接前往四个独立站点，也可通过右上角目录在作品之间跳转。

- 放大《东京塔》，查看照片细节。
- 翻看《妖精国余响》的场景原画。
- 在《栅域余烬》的回响分身主视觉和实际战场画面间切换。
- 按天浏览途屿的阳朔三日示例行程。

海浪声按需开启。动效可单独暂停，默认跟随系统的减少动态效果偏好。禁用 JavaScript 后仍可打开各作品站点。

[查看开场原画与生成提示词](https://github.com/LoseYoung/loseyoung-digital-islands/blob/main/docs/breach.md)

## 作品站点

| 作品 | 类型 | 站内内容 |
| --- | --- | --- |
| [照片岛](https://photos-island.lzy793222567.chatgpt.site/) | 摄影 | 浏览个人摄影作品。 |
| [妖精国余响](https://faerie-britain-echoes.lzy793222567.chatgpt.site/) | 奇幻角色扮演 | 与旅伴搭起营地，沿途敲响六口钟。 |
| [栅域余烬](https://digital-island-gridwake.lzy793222567.chatgpt.site/) | 第一人称生存射击 | 单机模式下，记录最多六秒的行动，返回起点和自己的分身夹击敌人。 |
| [途屿](https://roamisle.lzy793222567.chatgpt.site/) | 协作旅行规划 | 和同行者商量偏好，确定每日安排，也可先查看[阳朔示例](https://roamisle.lzy793222567.chatgpt.site/demo)。 |

## 维护与验证

项目名称与外链放在 `app/islands.ts`，首页结构与导航分别见 `app/page.tsx` 和 `app/navigation.tsx`。开场由 `app/opening.tsx`、`app/silver-sea.ts` 和 `app/constellation.ts` 共同呈现。作品区由 `app/projects.tsx` 与 `app/projects.css` 管理，图片放在 `public/works/`。

- 使用 Node.js 22.13.0 或更高版本。执行 `npm ci` 安装依赖，执行 `npm run dev` 启动开发服务器。
- 执行 `npm test` 检查 Sites 构建和渲染后的 HTML。依次执行 `npm run build:pages`、`npm run test:pages` 检查静态导出与资源路径。
- 浏览器测试需要 Playwright 和 Chromium。将 `TEST_URL` 设为正在运行的站点地址，在另一终端执行 `node tests/browser-motion.mjs`。
- GitHub Pages 与 Sites 分别发布。公开仓库的 `main` 分支通过检查后，GitHub Actions 会发布 Pages。更新 Sites 需要单独构建并部署对应提交。

完整中文说明请使用顶部的 `简体中文` 分支入口。默认仓库首页为英文版本。
