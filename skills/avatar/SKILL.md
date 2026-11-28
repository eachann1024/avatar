---
name: avatar
description: Generate deterministic, zero-auth avatar image URLs from avatar.cooool.top across three styles (Muse 3D humans & pets, Studio Editorial portraits, and Notion Hand-Drawn layered SVG) with studio lighting, pastel backdrops, and circle/squircle/square frames. Use when creating avatars for users, docs, Notion workspaces, AI agents, bots, or team profiles.
---

# Avatar (`avatar.cooool.top`)

Open-source, permanently free, zero-auth avatar service with 3 curated styles:

- **`muse`** — 110 soft-porcelain 3D studio portraits (80 humans + 30 pets), real PNG at `/v1/a.png`
- **`studio`** — 108 editorial gouache portraits, real PNG at `/v1/a.png`
- **`notion`** — real-time CC0 layered hand-drawn vector SVG at `/v1/a.svg`

## Direct URL Formulas

### Muse 3D / Studio Editorial (PNG)
```text
https://avatar.cooool.top/v1/a.png?style=muse&seed=cat-blue-eyes&light=softbox&bg=periwinkle&frame=squircle
https://avatar.cooool.top/v1/a.png?style=studio&seed=studio-cap-shades&light=warm&bg=peach&frame=circle
```

Pass any deterministic `seed` string (e.g. username or role) plus optional filters (`kind=human|pet`, `glasses=none|glasses|sunglasses`, `headwear=any|none|cap|beanie|beret|headband|headscarf|turban`, `beard=none|beard`, `skin=light|medium|deep`), or pass an exact catalog ID from `https://avatar.cooool.top/v1/catalog.json`.

### Notion Hand-Drawn (SVG)
```text
https://avatar.cooool.top/v1/a.svg?style=notion&hair=short-quiff&eyes=v01&brows=v01&nose=v01&glasses=round&beard=none&mouth=smile-warm&clothes=hoodie&skin=duotone&light=softbox&bg=periwinkle&frame=squircle
```

Or pass a deterministic seed only:
```text
https://avatar.cooool.top/v1/a.svg?style=notion&seed=alice&bg=mint&frame=circle
```

## Shared Parameters

- `light`: `softbox` (default) | `rim` | `warm` | `porcelain`
- `bg`: `porcelain` | `periwinkle` | `peach` | `butter` | `mint` | `sky` | `lavender` | `blush` | `coral` | `sage` | `transparent` | 6-digit hex `RRGGBB`
- `frame`: `circle` | `squircle` (default) | `rounded` (square corners)
- `size`: `32`–`512` (default `512`)

## Machine Discovery & MCP

- Full spec & trait slug list: `https://avatar.cooool.top/llms.txt`
- Full portrait catalog JSON: `https://avatar.cooool.top/v1/catalog.json`
- Streamable HTTP MCP (zero auth): `https://avatar.cooool.top/mcp`
  - Tools: `list_avatar_catalog`, `build_avatar_url`, `pick_avatar`, `generate_team_avatars`
