# Nightwave

Orca 的赛博朋克深色主题。品红与紫色主导，同一套配色覆盖应用界面、Chat、代码编辑器与终端。

插件包含两部分：

- 两套静态主题，任何环境都可用：`Nightwave V2`（品红/紫）与 `Nightwave V1`（最初的青蓝/靛紫配色）。它们也是没有任何外部取色数据时的回退。
- `trusted-worker`（`src/worker.ts`），读取 DMS 从壁纸派生的配色并调用 `appearance.apply`，让 Orca 跟随当前壁纸自动换色。它发布的主题在选单里显示为 `Nightwave (dark)`。

## 安装

从 GitHub 安装（仓库需要已发布 tag）：

```sh
orca plugin install luckjokerwang/nightwave-theme --json
```

也可以在 Settings → Plugins → Add marketplace 添加
`https://github.com/stablyai/orca-community-plugins.git` 后从插件市场安装。

## 开发安装

```sh
orca plugin dev load . --json
```

第一次加载会返回 `approval_required` 与一个 fingerprint，因为插件会运行代码并请求 `appearance:write`：

```sh
orca plugin dev load /tmp/nightwave-orca-theme --approve <fingerprint> --json
```

保持源码目录存在。改动文件后：

```sh
orca plugin dev reload . --json
```

## 使用

1. Settings → Plugins 确认 **Nightwave** 已启用。
2. Settings → Appearance 把主题模式选为 **Dark**，然后在应用主题与终端主题里各选一套：`Nightwave V2`、`Nightwave V1`，或 worker 发布的 `Nightwave (dark)`。

只要插件启用，worker 会把动态主题发布为 `plugin:local.nightwave-theme/runtime-dark` 并自动选中，因此不必手动切换：`~/.local/state/dms/dms-colors.json` 变化后约 2 秒内 Orca 的 app 与终端配色就会跟着变。

`Nightwave (dark)` 就是当前生效的动态主题（名字由 Orca 固定生成，`(dark)` 指深色模式）。它已经选中时再点不会有变化，属正常；想手动看静态配色就选 `Nightwave V2` / `Nightwave V1`，下一次 DMS 取色变化后 worker 会切回动态主题。

DMS 取色文件缺失或字段不全时，worker 只写一条 `DMS colors unavailable: ...` 日志，不做任何改动，静态 Nightwave 继续生效。

## 文件

- `themes/nightwave.json` — V2 应用、Chat、编辑器的颜色 token 与 TextMate 语法作用域。
- `terminal/nightwave.json` — V2 终端前景、背景、光标与 ANSI 调色板。
- `themes/nightwave-v1.json`、`terminal/nightwave-v1.json` — V1 经典青蓝配色，结构与 V2 相同。
- `src/worker.ts` — 读取 DMS 取色、映射为 app/terminal 主题、调用 `appearance.read` / `appearance.apply`；用 `fs.watchFile` 监听文件变化。
- `STYLE_SHOWCASE.md` — 全部 token、语法规则、终端 ANSI、DMS 映射与限制说明。

## 校验

```sh
orca plugin validate . --json
orca plugin inspect . --json
```

Orca 按插件安装来源决定发布者名称：仓库的 GitHub/GitLab owner，或本地目录的 `local`。参见
https://github.com/stablyai/orca/blob/main/docs/reference/plugin-authoring.md。

## 语言

Orca 界面语言由 Settings → Appearance → Language 控制，与本插件无关；插件只提供配色。`orca-plugin.json` 中的名称、命令与 JSON key 保持英文，面向人的说明使用简体中文。
