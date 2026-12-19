<p align="center">
  <a href="./README.md"><kbd>English</kbd></a>
  ·
  <a href="./README.zh-CN.md"><kbd>简体中文</kbd></a>
  ·
  <strong><kbd>日本語</kbd></strong>
</p>

# LoseYoung · デジタル・アイランズ

> Somewhere Between Real and Imagined

Digital Islands は、LoseYoung の写真作品、ブラウザーゲーム二作、共同で旅程を組める旅行プランナーを紹介するポートフォリオです。

このリポジトリではトップページの構成、演出、レスポンシブレイアウト、共有メタデータ、デプロイ設定を管理しています。各作品の機能やコンテンツは、それぞれのプロジェクトで管理します。

**公開サイト**

- [OpenAI Sites · Digital Islands](https://loseyoung-digital-islands.lzy793222567.chatgpt.site)
- [GitHub Pages · Digital Islands](https://loseyoung.github.io/loseyoung-digital-islands/)

## インタラクティブ版 · IJ-02

深い青の海からクジラが跳び上がります。スクロールすると、水しぶきが光の粒に変わり、写真作品『東京タワー』が浮かび上がります。最初の画面から各作品のサイトに直接移動することも、右上の目次から作品を選ぶこともできます。

- 『東京タワー』を拡大して細部を鑑賞できます。
- 『妖精国余響』では、舞台となる場所の背景原画をめくれます。
- 『栅域余烬』では、分身を描いたメインビジュアルと実際の戦場を切り替えて見られます。
- 旅行プランナー『途屿』では、陽朔で過ごす三日間の行程を日ごとに確認できます。

波音は手動でオンにできます。動きは初期状態で端末の視差効果を減らす設定に従い、画面上でも停止できます。JavaScript が無効でも、各作品へのリンクは利用できます。

[オープニングのアートワークと生成プロンプト](https://github.com/LoseYoung/loseyoung-digital-islands/blob/main/docs/breach.md)

## 作品サイト

| 作品 | ジャンル | サイトの内容 |
| --- | --- | --- |
| [Photos Island](https://photos-island.lzy793222567.chatgpt.site/) | 写真 | LoseYoung の写真を鑑賞できます。 |
| [Faerie Britain Echoes](https://faerie-britain-echoes.lzy793222567.chatgpt.site/) | ファンタジー RPG | 仲間と野営地を築き、六つの鐘を鳴らす巡礼の旅に出ます。 |
| [Gridwake](https://digital-island-gridwake.lzy793222567.chatgpt.site/) | 一人称視点のサバイバルシューター | ソロモードでは最長六秒間の行動を記録し、出発点に戻って分身と挟み撃ちにできます。 |
| [RoamIsle](https://roamisle.lzy793222567.chatgpt.site/) | 旅行計画 | 同行者の希望を持ち寄り、一日ごとの予定を話し合えます。[陽朔の旅行例](https://roamisle.lzy793222567.chatgpt.site/demo)も公開しています。 |

各サイトは独立して運営されています。トップページから外部サイトの稼働状況を監視する機能はありません。

## 技術スタック

| Category | Current stack |
| --- | --- |
| UI | React 19.2.6、TypeScript 5.9.3 |
| Routing / Rendering | Next.js 16.2.6 App Router、Sites 側は vinext 0.0.50 |
| Build | Vite 8.0.13、Cloudflare Vite plugin |
| Styling | Custom CSS、Tailwind CSS 4.2.1 / PostCSS |
| Motion | WebGL の海面、スクロールに連動する粒子、CSS、Web Audio |
| Hosting | OpenAI Sites / Cloudflare Workers、GitHub Pages |
| Checks | ESLint 9、Node.js テストランナー、Playwright |
| Optional foundation | Drizzle ORM / Kit、Cloudflare D1 / R2、ChatGPT auth helper |

通常の開発と Sites ビルドは `vinext` を使用します。`build:pages` は Next.js の静的エクスポートで GitHub Pages 用の成果物を生成します。D1、R2、ログイン補助機能は現在のトップページには接続していません。

## ディレクトリ構成

```text
.
├── app/
│   ├── page.tsx                  # トップページの構成
│   ├── islands.ts                # 作品情報とリンク
│   ├── navigation.tsx            # 目次と表示設定
│   ├── opening.tsx               # クジラと海のオープニング
│   ├── silver-sea.ts             # WebGL による波の描画
│   ├── constellation.ts          # スクロールに連動する粒子
│   ├── projects.tsx              # 写真、背景原画、戦場、旅程
│   ├── globals.css               # 書体と共通レイアウト
│   ├── projects.css              # 作品別のレイアウト
│   ├── layout.tsx                # メタデータとスタイルの読み込み
│   ├── fonts/                    # ローカルフォントとライセンス
│   └── chatgpt-auth.ts           # 将来用の認証ヘルパー
├── public/
│   ├── breach.webp               # 横長画面用
│   ├── breach-tall.webp          # 縦長画面用
│   └── works/                    # 作品の画像
├── docs/breach.md                # アートワークの記録
├── .github/workflows/            # 作品ページ検証、Pages 公開、翻訳の同期
├── scripts/build-pages.mjs       # Pages static export
├── tests/
│   ├── rendered-html.test.mjs
│   ├── pages-export.test.mjs
│   └── browser-motion.mjs
├── README.md                     # English (default)
├── README.zh-CN.md               # 简体中文
├── README.ja.md                  # 日本語
├── package.json
└── package-lock.json
```

## ローカル開発

### 必要環境

- Node.js **>= 22.13.0**
- npm
- Git

### 起動

```bash
git clone https://github.com/LoseYoung/loseyoung-digital-islands.git
cd loseyoung-digital-islands
npm ci
npm run dev
```

現在のトップページには、データベース、オブジェクトストレージ、ログイン設定などの必須環境変数はありません。

### よく使うコマンド

| Command | Purpose |
| --- | --- |
| `npm run dev` | vinext 開発サーバーを起動 |
| `npm run build` | OpenAI Sites 用 production build |
| `npm run build:pages` | GitHub Pages 用 static export を `out/` に生成 |
| `npm run test:pages` | Pages の出力と asset path を検証 |
| `npm start` | production preview を起動（事前 build が必要） |
| `npm run lint` | ESLint を実行 |
| `npm test` | build 後に HTML / resource tests を実行 |
| `node tests/browser-motion.mjs` | Chromium で作品表示、操作、動きの設定を確認 |
| `npm run db:generate` | DB schema を導入した場合のみ Drizzle migration を生成 |

コミット前に次のチェックを推奨します。

```bash
npm run lint
npm test
npm run build:pages
npm run test:pages
```

ブラウザーのテストには Playwright と Chromium が必要です。サーバーを起動し、別のターミナルで `TEST_URL` にサイトの URL を指定して `node tests/browser-motion.mjs` を実行します。Pages の検証ではリポジトリ名のサブパスも含めます。

## コンテンツ管理

作品名と URL は `app/islands.ts` で管理します。ページ内リンクを維持するため、既存の ID はそのまま使います。画像を `public/works/` に配置し、`app/projects.tsx` と `app/projects.css` で見せ方を調整します。オープニング画像を差し替える際は `app/layout.tsx` の共有画像も確認してください。

## デプロイ

### OpenAI Sites

`.openai/hosting.json` は既存の「LoseYoung · Digital Islands」プロジェクトに紐づいています。現在のポータルは D1 / R2 を必須としていません。

GitHub への push と Sites への公開は別工程です。リポジトリの更新だけでは既存 Sites 版は置き換わらず、対応する Sites ワークフローで再ビルド・再デプロイする必要があります。

### GitHub Pages

`.github/workflows/pages.yml` が設定済みです。`main` を対象とするプルリクエストでビルドと静的出力を検証します。公開リポジトリでは `main` への反映後、検証を通過したビルドを Pages に公開します。

ローカルで静的版を生成するには次のコマンドを実行します。

```bash
npm ci
npm run build:pages
npm run test:pages
```

既定の Pages base path は `/loseyoung-digital-islands` です。

## 現在の状態

- パッケージのバージョンは **0.1.0** です。
- 四つの作品を公開しています。コンテンツはソースコードで直接管理しています。
- `db/`、Drizzle、D1 / R2、`app/chatgpt-auth.ts` は将来の拡張に備えた基盤です。

## デザインノート

[横長画面と縦長画面のアートワーク](docs/breach.md)に制作時のプロンプトを記載しています。`docs/` で「历史归档」と表示される資料は旧版の記録です。
