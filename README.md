# YouTubePlus Extension

YouTubePlus is a Chrome Manifest V3 extension that augments the YouTube experience with enriched statistics, cosmetic personalisation, social engagement tools, and premium productivity helpers.

## Project structure

```text
extensions/
├── docs/                 # Functional specs & roadmap
├── src/
│   ├── background/       # Service worker logic
│   ├── content/          # Scripts injected into youtube.com
│   ├── options/          # Options page UI
│   ├── popup/            # Popup dashboard UI
│   ├── shared/           # Shared helpers (types, storage, messaging)
│   └── assets/           # Icons, theme previews, audio cues
├── manifest.json         # Chrome extension manifest
├── package.json          # Dependencies & scripts
├── tsconfig.json         # TypeScript configuration
├── tsup.config.ts        # Build/bundle config
└── README.md
```

## Feature tiers

| Tier | Features |
|------|----------|
| Free | Core watch tracking, daily/weekly stats, theme presets, quick overlays |
| YouTubePlus | Extended analytics, channel & genre leaderboards, advanced cosmetics, engagement automations |
| YouTubePlus Premium | Exports, productivity timers, focus mode, rewards, exclusive themes |

See the detailed breakdown in `docs/feature-spec.md`.

## Getting started

```powershell
npm install
npm run build
```

Load the generated `dist/` directory from the Chrome Extensions page (Developer Mode) to try the extension locally.

## Development scripts

- `npm run dev` – incremental rebuild while editing (watch mode)
- `npm run build` – clean production build to `dist/`
- `npm run lint` – run ESLint (coming soon)
- `npm run test` – run unit tests (coming soon)

## Roadmap

Initial release ships the full foundations: telemetry pipeline, UI dashboards, and tier gating. Future milestones will add multiplayer leaderboards, PDF/Excel exports, rewards economy, and focus/productivity tooling.
