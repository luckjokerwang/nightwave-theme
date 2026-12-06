# Nightwave V3 样式说明（Obsidian Neon Glass）

Nightwave V3 在完整保留 `Nightwave V2` 与 `Nightwave V1` 的基础上，重构了深紫赛博景深、可见玻璃边框、双动态视频背景与状态栏交互：

## 1. 核心升级点

1. **高辨识度深紫赛博景深（Opaque Surface Stack）**
   - `--worktree-sidebar`: `#0f0820`
   - `--editor-surface`: `#0d081c`
   - `--background`: `#140d29`
   - `--sidebar`: `#170f30`
   - `--tab-bar` / `--tab-inactive`: `#1a1036`
   - `--card`: `#1f1440`
   - `--popover`: `#24164a`
   - `--tab-active`: `#2b1959` 搭配电青活动标签文字 `--tab-active-foreground: #5ef4ff`
2. **可见霓虹玻璃边框与选区（Alpha Tokens）**
   - `--border` / `--split-divider`: `rgb(188 142 255 / 0.24)`
   - `--floating-border`: `rgb(255 62 181 / 0.52)`
   - `--worktree-sidebar-border`: `rgb(255 62 181 / 0.26)`
   - `--worktree-sidebar-active`: `rgb(255 62 181 / 0.22)` + 边框 `rgb(255 62 181 / 0.80)`
   - `--chat-user-message`: `rgb(255 62 181 / 0.18)`
   - `--editor-selection`: `rgb(60 238 255 / 0.25)`
3. **三套 `opacity: 1` 无声循环 H.264 动态背景（Orca ≥ 1.4.254）**
   - `Nightwave V3 Atmos`：霓虹极光丝带 × 液态霓虹流 × 双层赛博都市天际线 × 像素级抗锯齿激光网格。
   - `Nightwave V3 Aurora`：纯霓虹极光流 × 液态霓虹等离子体慢速循环。
   - `Nightwave V3 Matrix`：线性空间品红/电青光晕 + 多层霓虹赛博代码雨。
4. **状态栏小部件与 DMS 默认关闭**
   - 底部状态栏显示 `NW · V3`（点击即可切换 `NW · DMS`），`dmsAutoSync` 默认设为 `false`，避免手动切换主题后被后台自动覆盖。

## 2. 限制与校验

- 所有 UI 成对颜色均满足 WCAG AA `>= 4.5:1`，`tokenColors` 与 `--git-decoration-*` 满足 `>= 3.0:1`。
- `themes/nightwave.json`（V2）与 `themes/nightwave-v1.json`（V1）保持原样，未作任何改动。
