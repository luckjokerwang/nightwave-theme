# Nightwave

Orca 的赛博朋克主题套件。V3 采用「黑曜石紫霓虹玻璃（Obsidian Neon Glass）」设计语言，拉开深紫基底景深、电光青活动标签与可见霓虹玻璃边框，同时提供 **赛博都市动态背景（Atmos）** 与 **霓虹代码雨动态背景（Matrix）**，并完整保留 `Nightwave V2` 与 `Nightwave V1`。

## ⚠️ 如何看到动态视频背景（必读）

Orca 的文件树与代码编辑器永远是不透明的，动态背景只在 **终端（Terminal）** 与 **Agent Chat** 后方透出。请按以下步骤开启：

1. **Settings → Appearance → Interface → Dark theme**：选择 **`Nightwave V3 Atmos`**、**`Nightwave V3 Aurora`** 或 **`Nightwave V3 Matrix`**。
2. **Settings → Appearance → Interface / Terminal → Advanced**：将 **Background Opacity** 调低（推荐 **`0.35` ~ `0.65`**），并确保 **Reduce Visual Effects** 为 **Off**。
3. 切换到 **Terminal** 或 **Agent Chat** 标签页（保持 Orca 窗口聚焦，视频即会平滑循环播放）。

## 包含内容

- **V3 主题家族**：
  - `Nightwave V3`（静态深色版）：高辨识度深紫赛博基底、电青活动标签（`#5ef4ff`）、可见霓虹玻璃边框、38 条精细语法高亮与配套终端色板。
  - `Nightwave V3 Atmos`（极光流 × 液态霓虹 × 赛博都市融合版）：极光丝带与液态霓虹流光上空、双层错落霓虹天际线与锐利透视激光网格（`images/nightwave-atmos.mp4`）。
  - `Nightwave V3 Aurora`（纯霓虹极光流 × 液态霓虹流）：零建筑与网格干扰的慢速流光极光，文字清晰度极高（`images/nightwave-aurora.mp4`）。
  - `Nightwave V3 Matrix`（霓虹代码雨动态版）：多层赛博霓虹字符雨无声循环 H.264 视频（`images/nightwave-matrix.mp4`）。
  - `Nightwave V3 Daylight`（浅色配对主题）：高对比度淡紫瓷白浅色版 + 浅色终端色板。
- **赛博霓虹图标包**：`Nightwave Cyber Icons`（`icons/nightwave-icons.json`），65 个统一几何线性霓虹 SVG 图标。
- **全面升级 V1 / V2**：`Nightwave V2`（皇家品红紫）与 `Nightwave V1`（深海电青）及其终端色板已同步升级为 60+ 完整 Token、四层景深、半透明霓虹玻璃边框与 38 条精细语法高亮。
- **底部状态栏一键切主题**：右下角状态栏新增 **`NW · 主题`** 快捷按钮（也可在命令面板运行 `Nightwave: Next Theme`），点击即可循环切换 Nightwave 全系列主题。
- **DMS 壁纸同步（默认关闭）**：仅当本机存在 `~/.local/state/dms/dms-colors.json` 时显示 `NW · V3` 状态栏开关，默认不覆盖静态主题。

## 本地开发与校验

```sh
orca plugin validate . --json
orca plugin inspect . --json
orca plugin dev load .
```
