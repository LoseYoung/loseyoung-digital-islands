<p align="center">
  <strong><kbd>English</kbd></strong>
  ·
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/doc-zh"><kbd>简体中文</kbd></a>
  ·
  <a href="https://github.com/LoseYoung/loseyoung-digital-islands/tree/doc-ja"><kbd>日本語</kbd></a>
</p>

# LoseYoung · Digital Islands

> Somewhere Between Real and Imagined

Digital Islands is LoseYoung's personal collection of photography, games and travel projects. Each island has its own site and a small interactive piece you can try on the homepage.

**Live**

- [OpenAI Sites · Digital Islands](https://loseyoung-digital-islands.lzy793222567.chatgpt.site)
- [GitHub Pages · Digital Islands](https://loseyoung.github.io/loseyoung-digital-islands/)

## Interactive edition · IJ-01

The covers now remember the current session: close, scroll away, or switch tabs without discarding the photograph, runes, route, or hits. Expand the same play surface for more room; only **Restart** clears the round. Reloading the page still starts a fresh session.

- **Darkroom:** undo the last four strokes, fix a deliberately partial composition, and optionally add up to three browser-only images. No photo is uploaded or synced to a private gallery.
- **Forest:** combine Moon → Breeze → Spark to light the ruins; Moon → Spark → Breeze leaves light-seeds instead.
- **RoamIsle:** keep free exploration or try **Before Moonset**, a fictional four-stop route with a ferry deadline and three possible endings. This is not real travel advice or an AI itinerary.
- **Gridwake:** retry the same target sequence, compare uninterrupted rounds with matching field/input specifications, or copy a seed-only challenge link. No global ranking or score upload.
- **Star skipping:** a first-impact guide while dragging, a brief contact glint and droplets, and a moonlit landing area for the final skip.

[Interaction notes and session limits](docs/interactive-journeys.md)

## Current Experience

- Choose a landmark on the sea chart, open the illustrated index, or navigate with the arrow keys. Swipe left or right in close-up, or press Escape to return. Zoom in and drag to explore. At the original scale the corner control hides the interface.
- Separate desktop and portrait maps use individual coast, light and waterfall masks. WebGL creates ripples, moving foam and warm reflections. The lights and mist also work without WebGL. See the [art direction and source prompts](docs/archipelago.md).
- Wave audio starts on request. The motion preference follows the system until changed and is stored locally. The ocean renderer rests when the map leaves the viewport.
- Each of the four covers has an independent site link and a play control. When scripts are unavailable the map markers lead to the corresponding entries. The original photograph by Pramod Tiwari remains in the darkroom.

## Open Islands

| Island | Type | Summary | Link |
| --- | --- | --- | --- |
| Photos Island | Photography | A growing personal image archive collecting travel, cities, nature, and accidental encounters, allowing memory to settle slowly through photographs. | [Enter Photos Island](https://photos-island.lzy793222567.chatgpt.site/) |
| Faerie Britain Echoes | Fantasy / RPG | A space for preserving the echoes of Faerie Britain, its characters, and its journeys, reassembling the atmosphere that remains after the story ends. | [Enter Faerie Britain Echoes](https://faerie-britain-echoes.lzy793222567.chatgpt.site/) |
| Gridwake | Sci-Fi / FPS | A colder, sharper digital territory shaped by the rhythm of sci-fi and FPS design, bringing together combat, space, residual order, and unfamiliar environments. | [Enter Gridwake](https://digital-island-gridwake.lzy793222567.chatgpt.site/) |
| RoamIsle | AI Travel / Agent | An AI-assisted travel space where destination ideas, route planning, and scattered thoughts can gradually become a journey that is easier to discuss, reshape, and actually take. | [Enter RoamIsle](https://roamisle.lzy793222567.chatgpt.site/) |

Island names, descriptions, covers, and destinations are maintained centrally in `app/islands.ts`. The portal is responsible for presentation and navigation only; it does not perform live availability monitoring of the external island sites.

## Tech Stack

| Category | Current stack |
| --- | --- |
| UI | React 19.2.6, TypeScript 5.9.3 |
| Routing / Rendering | Next.js 16.2.6 App Router; vinext 0.0.50 on the Sites build path |
| Build | Vite 8.0.13, Cloudflare Vite plugin |
| Styling | Custom CSS, Tailwind CSS 4.2.1 / PostCSS |
| Motion | CSS Transform / Opacity, IntersectionObserver, requestAnimationFrame, WebGL water and wakes, Web Audio |
| Hosting | OpenAI Sites / Cloudflare Workers, GitHub Pages |
| Checks | ESLint 9, Node.js built-in test runner |
| Optional foundation | Drizzle ORM / Kit, Cloudflare D1 / R2, ChatGPT auth helper |

The default development and Sites build commands use `vinext`. `build:pages` uses a Next.js static export to produce the GitHub Pages version. D1, R2, and the login helper are not currently connected to the homepage experience.

## Project Structure

```text
.
├── app/
│   ├── page.tsx                  # Collection and footer
│   ├── islands.ts                # Island and experiment data
│   ├── voyage.tsx                # Scene selector, navigation and launch controls
│   ├── cartography.tsx           # Terrain, beacons and coastal courses
│   ├── atlas-ocean.ts            # WebGL water and waterfall rendering
│   ├── sea-sound.tsx             # Synthesized surf
│   ├── catalogue-motion.tsx      # Motion preferences
│   ├── instrument.tsx            # Island emblems
│   ├── playable-cover.tsx        # Embedded and expanded play sessions
│   ├── play/                     # Game engines and shared utilities
│   ├── globals.css               # Typography, navigation and responsive layout
│   ├── gallery.css               # Interactive collection and footer
│   ├── atlas.css                 # Sea chart, close-ups and index
│   ├── layout.tsx                # Metadata and style entry point
│   ├── fonts/                    # Local fonts and licenses
│   └── chatgpt-auth.ts           # Reserved ChatGPT auth helper
├── public/
│   ├── nocturnes/                # Four scenes and a contact sheet of cover art
│   └── moonlit-ocean-pramod-tiwari.jpg # Built-in darkroom photograph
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
├── .github/workflows/pages.yml  # GitHub Pages build and deployment
├── scripts/build-pages.mjs       # Pages static export and publish URL handling
├── tests/
│   ├── rendered-html.test.mjs    # Sites / server-rendered output checks
│   └── pages-export.test.mjs     # Pages export checks
├── README.md                     # English README on main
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
| `npm run db:generate` | Generate Drizzle migrations only after introducing DB schema changes |

Recommended before committing:

```bash
npm run lint
npm test
npm run build:pages
npm run test:pages
```

## Content Maintenance

Edit `app/islands.ts` to update the names, descriptions, activities and URLs. Each entry has a stable ID for in-page links and the scene filename. The two parts of `title` select the upright and italic lettering. The selector and cover contact sheet are composed for four islands.

[Scene sources and art direction](docs/nocturnes.md) describe the local artwork. If the first scene changes, update the sharing image in `app/layout.tsx` as well. Browser tests use `TEST_URL` to point at a running build. For the motion suite enable `TEST_PRODUCTION=true` to include the script-loading fallback.

## Deployment

### OpenAI Sites

`.openai/hosting.json` is linked to the existing “LoseYoung · Digital Islands” project. The current portal does not require D1 or R2; actual deployment resources and project bindings are managed by Sites.

A GitHub commit and a Sites deployment are separate steps. Updating the repository does not automatically replace the existing Sites version; the corresponding Sites workflow must rebuild and redeploy it.

### GitHub Pages

The repository includes `.github/workflows/pages.yml`. A push to `main` automatically installs dependencies, builds the project, performs the static export, checks assets, and deploys GitHub Pages.

To generate the same static version locally:

```bash
npm ci
npm run build:pages
npm run test:pages
```

The default Pages base path is `/loseyoung-digital-islands`. The export scripts and tests handle covers, fonts, scripts, styles, and sharing assets under that subpath.

## Design Notes

The [earlier catalogue notes](docs/curated-homepage.md) document the previous layout. The present design carries its deep blue palette, moonlit water and locally hosted Cormorant Garamond into a four-scene homepage.
