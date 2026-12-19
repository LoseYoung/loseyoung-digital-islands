<p align="center">
  <strong><kbd>English</kbd></strong>
  ·
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/doc-zh"><kbd>简体中文</kbd></a>
  ·
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/doc-ja"><kbd>日本語</kbd></a>
</p>

# LoseYoung · Digital Islands

> Somewhere Between Real and Imagined

Digital Islands brings together LoseYoung’s photography, two browser games and a collaborative travel planner. Each project has its own website.

**Live**

- [OpenAI Sites · Digital Islands](https://loseyoung-digital-islands.lzy793222567.chatgpt.site)
- [GitHub Pages · Digital Islands](https://loseyoung.github.io/loseyoung-digital-islands/)

## Interactive edition · IJ-02

A whale breaches the surface of a dark blue sea. As you scroll, the spray breaks into points of light and gives way to *Tokyo Tower*. You can also go straight to any of the four sites from the opening view.

The menu lets you jump between projects. Turn on the sound of the surf or pause motion independently. The page respects the system’s reduced motion setting. With JavaScript disabled, the project links remain available.

## Projects

| Project | On the homepage | On the project site |
| --- | --- | --- |
| [Photos Island](https://photos-island.lzy793222567.chatgpt.site/) | Open *Tokyo Tower* at a larger size. | Browse the photography collection. |
| [Faerie Britain Echoes](https://faerie-britain-echoes.lzy793222567.chatgpt.site/) | Leaf through the environment artwork. | Build a camp and follow the six bells on a fantasy pilgrimage. |
| [Gridwake](https://digital-island-gridwake.lzy793222567.chatgpt.site/) | Switch between the echo artwork and views of the battlegrounds. | In single-player mode, record up to six seconds of movement and fight alongside your echo. |
| [RoamIsle](https://roamisle.lzy793222567.chatgpt.site/) | Explore a three-day trip to Yangshuo, one day at a time. | Compare your group’s preferences and agree on a shared itinerary. |

The portal presents the four projects. Their sites run independently, and the portal does not monitor their availability.

## Tech Stack

| Category | Current stack |
| --- | --- |
| UI | React 19.2.6, TypeScript 5.9.3 |
| Routing / Rendering | Next.js 16.2.6 App Router, vinext 0.0.50 for Sites |
| Build | Vite 8.0.13, Cloudflare Vite plugin |
| Styling | Custom CSS, Tailwind CSS 4.2.1 / PostCSS |
| Motion | WebGL waves, scroll-driven particles, CSS, Web Audio |
| Hosting | OpenAI Sites / Cloudflare Workers, GitHub Pages |
| Checks | ESLint 9, Node.js test runner, Playwright |
| Optional foundation | Drizzle ORM / Kit, Cloudflare D1 / R2, ChatGPT auth helper |

The default development and Sites build commands use `vinext`. `build:pages` uses a Next.js static export to produce the GitHub Pages version. D1, R2, and the login helper are not currently connected to the homepage experience.

## Project Structure

```text
.
├── app/
│   ├── page.tsx                  # Homepage composition
│   ├── islands.ts                # Project information and destinations
│   ├── navigation.tsx            # Project menu and display controls
│   ├── opening.tsx               # Whale and ocean scene
│   ├── silver-sea.ts             # WebGL water renderer
│   ├── constellation.ts          # Scroll-driven particle transition
│   ├── projects.tsx              # Photograph, artwork, battlegrounds and itinerary
│   ├── globals.css               # Typography and responsive layout
│   ├── projects.css              # Project views
│   ├── layout.tsx                # Metadata and styles
│   ├── fonts/                    # Local fonts and licenses
│   └── chatgpt-auth.ts           # Reserved ChatGPT auth helper
├── public/
│   ├── breach.webp               # Landscape opening
│   ├── breach-tall.webp          # Portrait opening
│   └── works/                    # Project images
├── docs/breach.md                # Art direction and asset notes
├── worker/
│   └── index.ts                  # Worker request handling and image optimization entry
├── build/
│   └── sites-vite-plugin.ts      # Sites build helper
├── .openai/
│   └── hosting.json              # OpenAI Sites project binding and optional resources
├── db/
│   ├── index.ts                  # Optional D1 / Drizzle access helpers
│   └── schema.ts                 # No business tables at present
├── drizzle/                      # Database migration metadata
├── .github/workflows/            # Homepage checks, Pages and README translations
├── scripts/build-pages.mjs       # Pages static export and publish URL handling
├── tests/
│   ├── rendered-html.test.mjs    # Sites / server-rendered output checks
│   ├── pages-export.test.mjs     # Pages export checks
│   └── browser-motion.mjs        # Interactive browser checks
├── README.md                     # English README on main
├── README.zh-CN.md               # Simplified Chinese
├── README.ja.md                  # Japanese
├── vite.config.ts
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
├── tsconfig.json
├── tsconfig.pages.json
├── package.json
└── package-lock.json
```

## Local Development

### Requirements

- Node.js **>= 22.13.0**
- npm
- Git

### Start the development server

```bash
git clone https://github.com/LoseYoung/loseyoung-digital-islands.git
cd loseyoung-digital-islands
npm ci
npm run dev
```

The current homepage does not require a database, object storage, login configuration, or any mandatory business environment variables.

### Common commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the vinext development server |
| `npm run build` | Build the OpenAI Sites production output |
| `npm run build:pages` | Generate the GitHub Pages static export in `out/` |
| `npm run test:pages` | Validate the Pages export and asset paths |
| `npm start` | Start the production preview after building |
| `npm run lint` | Run ESLint |
| `npm test` | Build first, then run portal HTML and resource checks |
| `node tests/browser-motion.mjs` | Exercise project navigation, interactions and motion preferences in Chromium |
| `npm run db:generate` | Generate Drizzle migrations only after introducing DB schema changes |

Recommended before committing

```bash
npm run lint
npm test
npm run build:pages
npm run test:pages
```

For the browser suite, start the site, provide Playwright and its Chromium browser, and set `TEST_URL` to the address shown by the server. Run `node tests/browser-motion.mjs` in a second terminal. Include the repository subpath when testing a Pages export.

## Content Maintenance

Edit the project names and URLs in `app/islands.ts`. Preserve existing IDs so in-page links continue to work. Put new images in `public/works/` and update their presentation in `app/projects.tsx` and `app/projects.css`. Check the preview image in `app/layout.tsx` when changing the opening artwork.

## Deployment

### OpenAI Sites

`.openai/hosting.json` is linked to the existing “LoseYoung · Digital Islands” project. The current portal does not require D1 or R2. Sites manages deployment resources and project bindings.

GitHub and Sites publish independently. Rebuild and deploy the intended revision through the Sites workflow to update the Sites URL.

### GitHub Pages

The repository includes `.github/workflows/pages.yml`. Pull requests to `main` run build and export checks. The workflow deploys a passing `main` build when the repository is public.

Generate the static version locally with these commands

```bash
npm ci
npm run build:pages
npm run test:pages
```

The default Pages base path is `/loseyoung-digital-islands`. The export scripts and tests handle project images, fonts, scripts, styles and sharing assets under that subpath.

## Design Notes

[Artwork and source prompts](docs/breach.md) document the landscape and portrait compositions. The opening and the four projects share a dark blue palette and locally hosted serif type. Historical design notes in `docs/` are marked as archived.
