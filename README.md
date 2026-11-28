# Avatar (`avatar.cooool.top`)

开源、永久免费、零鉴权的棚拍头像拼装台与边缘直链 API：支持 **Muse 3D**（110 款，含 80 人物与 30 萌宠）、**原创插画**（108 款）与 **Notion 手绘**（实时分层 CC0 矢量拼装）。

在线拼装台：**https://avatar.cooool.top**

## 快速接入

- **直链 URL**
  - Muse 3D：`https://avatar.cooool.top/v1/a.png?style=muse&seed=cat-blue-eyes&light=softbox&bg=periwinkle&frame=squircle`
  - 原创插画：`https://avatar.cooool.top/v1/a.png?style=studio&seed=studio-cap-shades&light=warm&bg=peach&frame=circle`
  - Notion 手绘：`https://avatar.cooool.top/v1/a.svg?style=notion&hair=short-quiff&eyes=v01&brows=v01&nose=v01&glasses=round&beard=none&mouth=smile-warm&clothes=hoodie&skin=duotone&light=softbox&bg=periwinkle&frame=squircle`
- **llms.txt**：`https://avatar.cooool.top/llms.txt`
- **Agent Skill**：`npx skills add eachann1024/avatar`
- **MCP（Streamable HTTP，免鉴权）**：`https://avatar.cooool.top/mcp`
- **图库索引 JSON**：`https://avatar.cooool.top/v1/catalog.json`

## 参数一览

| 参数 | 可选值 | 说明 |
| --- | --- | --- |
| `style` | `muse` / `studio` / `notion` | 三种画风 |
| `seed` | 任意字符或具体角色 ID | 相同 seed 恒定复现同一头像 |
| `light` | `softbox` / `rim` / `warm` / `porcelain` | 四种棚拍光效 |
| `bg` | 10 种内置背景色、`transparent` 或 6 位十六进制色值 | 棚拍渐变背景或透明底 |
| `frame` | `circle` / `squircle` / `rounded` | 圆形、超椭圆、方角画框 |
| `size` | `32`–`512`（默认 `512`） | 输出尺寸（像素） |

Notion 手绘模式另支持逐项拼装：`hair`、`eyes`、`brows`、`nose`、`glasses`、`beard`、`mouth`、`clothes`、`skin`（`paper` / `duotone` / `mst-1`–`mst-10`），完整清单见 [`/llms.txt`](https://avatar.cooool.top/llms.txt)。

## 隐私与自托管

- 线上仅按日汇总统计调用次数、接口类型与响应码，**不记录 IP、Cookie 与 seed 原文**；公开汇总见 `/v1/stats`。
- 自托管部署到 Cloudflare Workers（依赖 Bun、ImageMagick `magick` 与 Wrangler）：

```sh
git clone https://github.com/eachann1024/avatar.git
cd avatar
# 如需彻底关闭遥测，在 wrangler.jsonc 中将 TELEMETRY 设为 "0" 并移除 d1_databases
bun run deploy
```

## 开源协议

- 代码：MIT License
- Notion 手绘部件：基于 Pablo Stanley 开源的 Notionists（CC0-1.0）
