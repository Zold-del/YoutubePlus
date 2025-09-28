# YouTubePlus – Feature Specification

This document captures the functional scope grouped by experience areas and monetisation tiers.

## Analytical telemetry

| Capability | Free | YouTubePlus | Premium |
|------------|:----:|:-----------:|:-------:|
| Watch session tracking (start/stop, duration) | ✅ | ✅ | ✅ |
| Long-form vs Shorts vs Live classification | ✅ | ✅ | ✅ |
| Daily/weekly/monthly aggregates | ✅ | ✅ | ✅ |
| Channel leaderboard (top 5) | 〽️ (basic) | ✅ | ✅ |
| Genre insights | 〽️ (basic) | ✅ | ✅ |
| Export (CSV, PDF, Excel) | ❌ | 〽️ (CSV) | ✅ (all) |
| Real-time popup stats | ✅ | ✅ | ✅ |
| Graphical trends (sparkline, charts) | ❌ | ✅ | ✅ |

## Cosmetic personalisation

| Capability | Free | YouTubePlus | Premium |
|------------|:----:|:-----------:|:-------:|
| Theme presets (retro, cyberpunk, minimalist) | ✅ | ✅ (more) | ✅ (exclusive) |
| Ultra-dark mode | ✅ | ✅ | ✅ |
| Dynamic backgrounds (video/image) | ❌ | ✅ | ✅ (animated packs) |
| Custom icons for actions | ❌ | ✅ | ✅ |
| Custom action sounds | ❌ | ✅ | ✅ (rare audio) |
| Playback bar skins | ❌ | ✅ | ✅ (animated) |

## Social & engagement

| Capability | Free | YouTubePlus | Premium |
|------------|:----:|:-----------:|:-------:|
| Auto-like (configurable delay) | ❌ | ✅ | ✅ |
| Quick comments palette | ❌ | ✅ | ✅ |
| Custom badge (profile overlay) | ❌ | ✅ | ✅ (animated) |
| Friend leaderboard | ❌ | 〽️ (local import) | ✅ (cloud sync) |
| Subscription alerts | ❌ | ✅ | ✅ (smart routing) |

## Premium tools

| Capability | Free | YouTubePlus | Premium |
|------------|:----:|:-----------:|:-------:|
| Productivity timer | ❌ | ❌ | ✅ |
| Focus mode (hide distractions) | ❌ | ❌ | ✅ |
| Rewards (earn & unlock cosmetics) | ❌ | ❌ | ✅ |

## Utilities & extras

| Capability | Free | YouTubePlus | Premium |
|------------|:----:|:-----------:|:-------:|
| Popup quick stats | ✅ | ✅ | ✅ |
| Custom shortcuts | ✅ | ✅ | ✅ |
| Remote control via phone | ❌ | 〽️ (LAN) | ✅ (cloud relay) |
| Multi-window playback | ❌ | ✅ | ✅ |
| Thumbnail/title downloader | ❌ | ✅ | ✅ |
| Data saver (adaptive quality) | ❌ | ✅ | ✅ (smart triggers) |

## Open questions

- **Friend leaderboard backend** – evaluate Firebase vs Supabase. MVP keeps scores locally.
- **Genre classification** – leverage YouTube categories, fallback to heuristics.
- **Privacy** – ensure telemetry remains local unless user opts into cloud sync.
