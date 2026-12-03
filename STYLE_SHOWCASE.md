# Nightwave V2 样式说明

Nightwave V2 是静态主题 + 动态取色两层结构：

- **静态层**：`themes/nightwave.json`、`terminal/nightwave.json`，纯色，任何环境都能用。另附 `Nightwave V1`（`themes/nightwave-v1.json`、`terminal/nightwave-v1.json`），即最初的青蓝/靛紫配色，作为独立可选项保留。
- **动态层**：`src/worker.ts` 读取 `~/.local/state/dms/dms-colors.json`，把 DMS 从壁纸派生的 Material 配色映射成 app 与终端主题，通过 `appearance.apply` 发布并选中；发布出的主题在 Orca 选单里显示为 `Nightwave (dark)`。

所有颜色都是纯色；没有渐变、半透明或 glow。

## 配色骨架

| 角色 | 颜色 | 用途 |
| --- | --- | --- |
| 底色 | `#0b0714` | 主画布、编辑器、终端背景 |
| 卡片 | `#1b0f2d` | 卡片、活动标签 |
| 弹层 | `#211238` | popover、用户消息 |
| 主强调 | `#ff4fd8` | 主按钮、光标、ring、活动指示条 |
| 次强调 | `#c08bff` | 函数、重命名标记 |
| 青色 | `#5ef1ff` | 类型、属性、未跟踪文件 |
| 绿色 | `#7dff9a` | 字符串、插入/新增 diff |
| 橙色 | `#ffb86b` | 常量、数字、修改标记 |
| 粉色 | `#ff7a9c` | 删除、错误 |
| 正文 | `#f4ecff` | 前景 |
| 弱化 | `#b79ad6` | 注释、标点、次要文本 |

## App token（静态主题）

| token | 值 |
| --- | --- |
| `--background` | `#0b0714` |
| `--editor-surface` | `#0b0714` |
| `--foreground` | `#f4ecff` |
| `--card` | `#1b0f2d` |
| `--card-foreground` | `#f4ecff` |
| `--popover` | `#211238` |
| `--popover-foreground` | `#f4ecff` |
| `--primary` | `#ff4fd8` |
| `--primary-foreground` | `#12061f` |
| `--secondary` | `#2a1745` |
| `--secondary-foreground` | `#f4ecff` |
| `--muted` | `#241238` |
| `--muted-foreground` | `#b79ad6` |
| `--accent` | `#3a1a58` |
| `--accent-foreground` | `#ff9df0` |
| `--border` | `#33204f` |
| `--floating-border` | `#4a2a6e` |
| `--menu-separator` | `#2a1745` |
| `--input` | `#33204f` |
| `--ring` | `#ff4fd8` |
| `--chart-1` | `#ff4fd8` |
| `--chart-2` | `#c08bff` |
| `--chart-3` | `#5ef1ff` |
| `--chart-4` | `#7dff9a` |
| `--chart-5` | `#ffb86b` |
| `--sidebar` | `#160b26` |
| `--sidebar-foreground` | `#f4ecff` |
| `--sidebar-primary` | `#ff4fd8` |
| `--sidebar-primary-foreground` | `#12061f` |
| `--sidebar-accent` | `#2a1745` |
| `--sidebar-accent-foreground` | `#ff9df0` |
| `--sidebar-border` | `#241238` |
| `--sidebar-ring` | `#ff4fd8` |
| `--worktree-sidebar` | `#0f0819` |
| `--worktree-sidebar-foreground` | `#f4ecff` |
| `--worktree-sidebar-accent` | `#2a1745` |
| `--worktree-sidebar-accent-foreground` | `#ff9df0` |
| `--worktree-sidebar-border` | `#160b26` |
| `--worktree-sidebar-section-divider` | `#241238` |
| `--worktree-sidebar-ring` | `#ff4fd8` |
| `--worktree-sidebar-active` | `#3a1a58` |
| `--worktree-sidebar-active-border` | `#ff4fd8` |
| `--host-badge` | `#3a1a58` |
| `--host-badge-foreground` | `#ff9df0` |
| `--tab-bar` | `#12091f` |
| `--tab-active` | `#1b0f2d` |
| `--tab-active-foreground` | `#f4ecff` |
| `--tab-active-indicator` | `#ff4fd8` |
| `--tab-inactive` | `#12091f` |
| `--tab-inactive-foreground` | `#b79ad6` |
| `--split-divider` | `#33204f` |
| `--split-divider-hover` | `#ff4fd8` |
| `--chat-user-message` | `#211238` |
| `--chat-bold-foreground` | `#ffffff` |
| `--chat-muted-foreground` | `#b79ad6` |
| `--chat-inline-code` | `#241238` |
| `--chat-inline-code-foreground` | `#ff9df0` |
| `--chat-inline-code-border` | `#4a2a6e` |
| `--chat-code-block` | `#12091f` |
| `--chat-selection` | `#5a2a7a` |
| `--chat-selection-foreground` | `#ffffff` |
| `--text-link` | `#ff9df0` |
| `--theme-accent-foreground` | `#12061f` |
| `--editor-selection` | `#4a2a6e` |
| `--diff-added` | `#7dff9a` |
| `--diff-added-background` | `#12301f` |
| `--diff-added-emphasis` | `#1c4a2e` |
| `--diff-added-gutter` | `#1c4a2e` |
| `--diff-removed` | `#ff7a9c` |
| `--diff-removed-background` | `#33101e` |
| `--diff-removed-emphasis` | `#5a1a2e` |
| `--diff-removed-gutter` | `#5a1a2e` |
| `--git-decoration-added` | `#7dff9a` |
| `--git-decoration-modified` | `#ffb86b` |
| `--git-decoration-deleted` | `#ff7a9c` |
| `--git-decoration-renamed` | `#c08bff` |
| `--git-decoration-untracked` | `#5ef1ff` |
| `--git-decoration-copied` | `#ff9df0` |
| `--git-decoration-ignored` | `#b79ad6` |

## 语法规则（tokenColors）

| 规则 | scope | 颜色 / 样式 |
| --- | --- | --- |
| Comments | `comment`, `punctuation.definition.comment` | `#b79ad6`，italic |
| Keywords and storage | `keyword`, `keyword.operator`, `storage`, `storage.type`, `storage.modifier` | `#ff4fd8` |
| Types and classes | `entity.name.type`, `entity.name.class`, `entity.name.namespace`, `entity.other.inherited-class`, `support.type`, `support.class` | `#5ef1ff` |
| Strings | `string`, `punctuation.definition.string`, `markup.inline.raw`, `markup.raw` | `#7dff9a` |
| Functions | `entity.name.function`, `support.function`, `meta.function-call` | `#c08bff` |
| Constants and numbers | `constant`, `constant.numeric`, `constant.language`, `support.constant`, `variable.other.constant` | `#ffb86b` |
| Variables and identifiers | `variable`, `entity.name`, `meta.identifier` | `#f4ecff` |
| Parameters | `variable.parameter` | `#ff9df0`，italic |
| Tags | `entity.name.tag` | `#7dff9a` |
| Attributes | `entity.other.attribute-name` | `#5ef1ff` |
| Headings | `markup.heading`, `entity.name.section` | `#ff4fd8`，bold |
| Links | `markup.underline.link`, `string.other.link` | `#ff9df0`，underline |
| Bold | `markup.bold` | bold |
| Italic | `markup.italic` | italic |
| Escapes and regex | `constant.character.escape`, `string.regexp` | `#5ef1ff` |
| Inserted | `markup.inserted` | `#7dff9a` |
| Deleted and invalid | `markup.deleted`, `invalid` | `#ff7a9c` |
| Punctuation | `punctuation`, `meta.brace` | `#b79ad6` |

## 终端 ANSI（静态主题）

| 字段 | 值 | 字段 | 值 |
| --- | --- | --- | --- |
| foreground | `#f4ecff` | background | `#0b0714` |
| cursor | `#ff4fd8` | black | `#241238` |
| red | `#ff6e84` | brightBlack | `#6b4a86` |
| green | `#7dff9a` | brightRed | `#ff9aae` |
| yellow | `#ffd36b` | brightGreen | `#a8ffbd` |
| blue | `#8aa8ff` | brightYellow | `#ffe49a` |
| magenta | `#ff4fd8` | brightBlue | `#b0c4ff` |
| cyan | `#5ef1ff` | brightMagenta | `#ff8ae6` |
| white | `#f4ecff` | brightCyan | `#92f6ff` |
| | | brightWhite | `#ffffff` |

## DMS 动态映射

worker 读取 `~/.local/state/dms/dms-colors.json`，只使用 `colors.dark`（记作 `c`）与 `dank16.colorN.dark`（记作 `a`）。动态主题的 id 固定为 `plugin:local.nightwave-theme/runtime-dark`。

| 来源 | token |
| --- | --- |
| `c.background` | `--background`、`--editor-surface` |
| `c.on_background` | `--foreground` |
| `c.surface_container` | `--card`、`--muted`、`--chat-inline-code`、`--diff-added-background`、`--diff-removed-background` |
| `c.on_surface` | `--card-foreground`、`--secondary-foreground`、`--popover-foreground`、`--sidebar-foreground`、`--worktree-sidebar-foreground`、`--tab-active-foreground`、`--chat-bold-foreground`、`--chat-selection-foreground` |
| `c.surface_container_high` | `--popover`、`--secondary`、`--sidebar-accent`、`--worktree-sidebar-accent`、`--worktree-sidebar-active`、`--host-badge`、`--chat-user-message`、`--diff-added-emphasis`、`--diff-added-gutter`、`--diff-removed-emphasis`、`--diff-removed-gutter` |
| `c.surface_container_highest` | `--accent`、`--chat-selection`、`--editor-selection` |
| `c.surface_container_low` | `--sidebar`、`--tab-bar`、`--tab-inactive`、`--chat-code-block`、`--worktree-sidebar-border` |
| `c.surface_container_lowest` | `--worktree-sidebar` |
| `c.on_surface_variant` | `--muted-foreground`、`--tab-inactive-foreground`、`--chat-muted-foreground`、`--git-decoration-ignored` |
| `c.outline_variant` | `--border`、`--input`、`--menu-separator`、`--sidebar-border`、`--worktree-sidebar-section-divider`、`--split-divider`、`--chat-inline-code-border` |
| `c.outline` | `--floating-border` |
| `c.primary` | `--primary`、`--ring`、`--accent-foreground`、`--sidebar-primary`、`--sidebar-accent-foreground`、`--worktree-sidebar-accent-foreground`、`--worktree-sidebar-active-border`、`--worktree-sidebar-ring`、`--host-badge-foreground`、`--tab-active-indicator`、`--split-divider-hover`、`--chat-inline-code-foreground`、`--text-link`、`--git-decoration-untracked` |
| `c.on_primary` | `--primary-foreground`、`--sidebar-primary-foreground`、`--theme-accent-foreground` |
| `c.secondary` | `--git-decoration-renamed` |
| `c.error` | `--diff-removed`、`--git-decoration-deleted` |
| `a.color1.dark` … `a.color5.dark` | `--chart-1` … `--chart-5` |
| `a.color2.dark` | `--diff-added`、`--git-decoration-added` |
| `a.color3.dark` | `--git-decoration-modified` |
| `a.color6.dark` | `--git-decoration-copied` |

语法颜色同样取自 DMS：注释 `c.on_surface_variant`；关键字 `c.tertiary`；类型、属性、链接、参数、转义/正则 `c.primary`；字符串、标签、插入 `a.color2.dark`；函数 `c.secondary`；常量 `a.color3.dark`；变量 `c.on_surface`；标题 `c.primary` bold；删除/非法 `c.error`；标点 `c.outline`。

终端动态映射：

| 字段 | 来源 |
| --- | --- |
| foreground | `c.on_background` |
| background | `c.background` |
| cursor | `c.primary` |
| black | `c.surface_container` |
| brightBlack | `c.outline` |
| red | `c.error` |
| brightRed | `a.color9.dark` |
| green | `a.color2.dark` |
| brightGreen | `a.color10.dark` |
| yellow | `a.color3.dark` |
| brightYellow | `a.color11.dark` |
| blue | `a.color4.dark` |
| brightBlue | `a.color12.dark` |
| magenta | `a.color5.dark` |
| brightMagenta | `a.color13.dark` |
| cyan | `a.color6.dark` |
| brightCyan | `a.color14.dark` |
| white | `c.on_background` |
| brightWhite | `a.color15.dark` |

## V1（经典青蓝）

`Nightwave V1` 与 V2 并列存在于应用主题与终端主题选单中，内容就是 0.1.0 那一版：

| 角色 | 颜色 |
| --- | --- |
| 底色 | `#0a0e1c` |
| 卡片 | `#111d30` |
| 主强调 | `#5ef1ff` |
| 次要 / 靛紫 | `#5ea1ff` / `#bd5eff` |
| 绿色 | `#5eff6c` |
| 黄色 | `#f1ff5e` |
| 红色 | `#ff6e5e` |
| 正文 | `#d7e6f5` |
| 弱化 | `#8395ad` |

它只覆盖 0.1.0 那套 token（没有 `--diff-*`、`--tab-*`、`--chat-*` 之外的 V2 新增项），其余 token 由 Orca 从 `--background`、`--foreground` 派生。选用后，下一次 DMS 取色变化仍会由 worker 切回动态主题。

## 限制

- **渐变不可用。** Orca 的主题 schema 只接受颜色值（hex、颜色函数、颜色名），`linear-gradient`、`radial-gradient`、`color-mix` 会被拒绝。层次感来自纯色分层（`#0b0714` → `#12091f` → `#1b0f2d` → `#211238`）与高饱和强调色，不是渐变。
- **主题背景图只能来自插件自身。** 主题的 `background` 字段存在，但只能引用插件目录内打包的图片/视频；Orca 没有“让用户选任意本地图片当背景”的设置。想透出自己的桌面壁纸，只能调低终端背景不透明度让窗口透明，那是 Orca 的终端外观选项，不是主题背景图。
- **当前版本不打包壁纸。** 只提供配色；动态跟随由 DMS 取色完成。
- **动态主题会覆盖手动选择。** worker 每次应用都会把 app/terminal 主题切到 `runtime-dark`。手动切回静态 Nightwave 后，下一次 `dms-colors.json` 变化仍会切回动态主题。
- **DMS 不可用时静默回退。** 文件缺失、JSON 损坏或字段不全时只写一条日志，保留当前主题。
