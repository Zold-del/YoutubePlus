# Delivery roadmap

## Milestone 1 – Telemetry foundation

- Instrument YouTube playback detection (content script)
- Persist watch sessions locally (IndexedDB via chrome.storage)
- Daily/weekly/monthly aggregation in background worker
- Popup dashboard with live stats preview
- Basic theme toggles (ultra dark, retro, cyberpunk)

## Milestone 2 – Engagement & cosmetics

- Auto-like rules with grace period
- Quick comment palette with custom phrases
- Playback bar skins & custom icons injection
- Genre and channel leaderboards with charts
- Dynamic backgrounds and sound cues

## Milestone 3 – Premium suite

- Productivity timer & focus mode overlays
- Reward progression and cosmetic unlocks
- PDF/Excel export service
- Friend leaderboard (cloud sync) & subscription alerts
- Remote control companion and multi-window playback

## Engineering checklist

- [ ] Unit tests for stat aggregation & reward logic
- [ ] Integration tests for content/background messaging
- [ ] Telemetry opt-in banner & privacy policy link
- [ ] CI pipeline (lint, test, build)
- [ ] Store listing assets & pitch deck
