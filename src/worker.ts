import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { OrcaWorkerApi } from "orca/worker";

/** DMS writes the palette derived from the current wallpaper here. */
const DMS_COLORS = path.join(os.homedir(), ".local", "state", "dms", "dms-colors.json");
/** Coalesce the burst of writes DMS makes while it rewrites the file. */
const DEBOUNCE_MS = 300;
const SETTING_DMS_AUTO_SYNC = "dmsAutoSync";
const SETTING_ACTIVE_THEME = "activeTheme";
const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

interface ThemePreset {
  id: string;
  shortLabel: string;
  title: string;
  appPath: string;
  terminalPath: string;
}

const THEME_PRESETS: ThemePreset[] = [
  { id: "nightwave-v3-atmos", shortLabel: "NW · Atmos", title: "Nightwave V3 Atmos", appPath: "themes/nightwave-v3-atmos.json", terminalPath: "terminal/nightwave-v3.json" },
  { id: "nightwave-v3-aurora", shortLabel: "NW · Aurora", title: "Nightwave V3 Aurora", appPath: "themes/nightwave-v3-aurora.json", terminalPath: "terminal/nightwave-v3.json" },
  { id: "nightwave-v3-matrix", shortLabel: "NW · Matrix", title: "Nightwave V3 Matrix", appPath: "themes/nightwave-v3-matrix.json", terminalPath: "terminal/nightwave-v3.json" },
  { id: "nightwave-v3", shortLabel: "NW · V3", title: "Nightwave V3", appPath: "themes/nightwave-v3.json", terminalPath: "terminal/nightwave-v3.json" },
  { id: "nightwave", shortLabel: "NW · V2", title: "Nightwave V2", appPath: "themes/nightwave.json", terminalPath: "terminal/nightwave.json" },
  { id: "nightwave-v1", shortLabel: "NW · V1", title: "Nightwave V1", appPath: "themes/nightwave-v1.json", terminalPath: "terminal/nightwave-v1.json" },
  { id: "nightwave-v3-daylight", shortLabel: "NW · Daylight", title: "Nightwave V3 Daylight", appPath: "themes/nightwave-v3-daylight.json", terminalPath: "terminal/nightwave-v3-daylight.json" }
];

type DarkColors = Record<string, string>;
type Dank16 = Record<string, { dark?: string }>;

/** Fields the mapping below reads; a partial file keeps the static Nightwave theme instead. */
const DARK_COLOR_FIELDS = [
  "background",
  "error",
  "on_background",
  "on_primary",
  "on_surface",
  "on_surface_variant",
  "outline",
  "outline_variant",
  "primary",
  "secondary",
  "surface_container",
  "surface_container_high",
  "surface_container_highest",
  "surface_container_low",
  "surface_container_lowest",
  "tertiary"
] as const;
const ANSI_SLOTS = 15;

let pending: ReturnType<typeof setTimeout> | undefined;
/** The watcher fires more than once per DMS rewrite; the same reason is one log line. */
let lastUnavailable: string | null = null;
const disposables: { dispose(): void }[] = [];

function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.slice(1);
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const a = Math.max(0, Math.min(1, Number(alpha.toFixed(2))));
  return `rgb(${r} ${g} ${b} / ${a})`;
}

async function isDmsAutoSyncEnabled(orca: OrcaWorkerApi): Promise<boolean> {
  try {
    const res = await orca.host.call("settings.get", {});
    const settings = (res as { settings?: Record<string, unknown> } | undefined)?.settings;
    return settings?.[SETTING_DMS_AUTO_SYNC] === true;
  } catch {
    return false;
  }
}

async function updateStatusBar(orca: OrcaWorkerApi, dmsEnabled: boolean): Promise<void> {
  try {
    const hasDms = fs.existsSync(DMS_COLORS);
    if (!hasDms) {
      await orca.host.call("statusBar.update", {
        id: "nightwave-status",
        visible: false
      });
      return;
    }
    await orca.host.call("statusBar.update", {
      id: "nightwave-status",
      text: dmsEnabled ? "NW · DMS" : "NW · V3",
      tone: dmsEnabled ? "success" : "accent",
      tooltip: dmsEnabled
        ? "Nightwave：DMS 壁纸同步已开启（点击暂停）"
        : "Nightwave V3 静态模式（点击开启 DMS 壁纸同步）",
      visible: true
    });
  } catch {
    // Ignore on older hosts or if status bar item is unavailable.
  }
}

async function syncStatusBar(orca: OrcaWorkerApi): Promise<void> {
  const enabled = await isDmsAutoSyncEnabled(orca);
  await updateStatusBar(orca, enabled);
}

function getPresetById(id: unknown): ThemePreset {
  return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS[0];
}

async function getActiveThemeId(orca: OrcaWorkerApi): Promise<string> {
  try {
    const res = await orca.host.call("settings.get", {});
    const settings = (res as { settings?: Record<string, unknown> } | undefined)?.settings;
    const val = settings?.[SETTING_ACTIVE_THEME];
    return typeof val === "string" ? val : THEME_PRESETS[0].id;
  } catch {
    return THEME_PRESETS[0].id;
  }
}

async function updateThemeSwitcherBar(orca: OrcaWorkerApi, preset: ThemePreset): Promise<void> {
  try {
    await orca.host.call("statusBar.update", {
      id: "nightwave-theme-switcher",
      text: preset.shortLabel,
      tone: "accent",
      tooltip: `当前：${preset.title}（点击切换下一套 Nightwave 主题）`,
      visible: true
    });
  } catch {
    // Ignore on older hosts or if status bar item is unavailable.
  }
}

async function applyAppearancePayload(orca: OrcaWorkerApi, appJson: string, terminalJson: string): Promise<{ ok: boolean; strippedBackground: boolean; message: string }> {
  const tryApply = async (appStr: string): Promise<void> => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const { revision } = await orca.host.call("appearance.read", {});
        await orca.host.call("appearance.apply", { expectedRevision: revision, app: appStr, terminal: terminalJson });
        return;
      } catch (error) {
        if (attempt === 0 && hostErrorCode(error) === "conflict") {
          continue;
        }
        throw error;
      }
    }
  };

  try {
    await tryApply(appJson);
    return { ok: true, strippedBackground: false, message: "applied" };
  } catch (error) {
    const parsed = JSON.parse(appJson) as Record<string, unknown>;
    if ("background" in parsed) {
      delete parsed.background;
      try {
        await tryApply(JSON.stringify(parsed));
        return { ok: true, strippedBackground: true, message: "applied colors without background" };
      } catch (retryErr) {
        const msg = retryErr instanceof Error ? retryErr.message : String(retryErr);
        return { ok: false, strippedBackground: true, message: msg };
      }
    }
    const msg = error instanceof Error ? error.message : String(error);
    return { ok: false, strippedBackground: false, message: msg };
  }
}

function readDms(): { c: DarkColors; a: Dank16 } | { unavailable: string } {
  let text: string;
  try {
    text = fs.readFileSync(DMS_COLORS, "utf8");
  } catch (error) {
    return { unavailable: error instanceof Error ? error.message : String(error) };
  }
  let parsed: { colors?: { dark?: DarkColors }; dank16?: Dank16 };
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { unavailable: error instanceof Error ? error.message : String(error) };
  }
  const c = parsed.colors?.dark;
  const a = parsed.dank16;
  if (!c || !a) {
    return { unavailable: "colors.dark and dank16 are required" };
  }
  const missing = DARK_COLOR_FIELDS.filter((field) => !isHex(c[field]));
  for (let slot = 1; slot <= ANSI_SLOTS; slot++) {
    if (!isHex(a[`color${slot}`]?.dark)) {
      missing.push(`dank16.color${slot}.dark`);
    }
  }
  if (missing.length > 0) {
    return { unavailable: `missing ${missing.join(", ")}` };
  }
  return { c, a };
}

function rule(
  name: string,
  scope: string[],
  settings: { foreground?: string; fontStyle?: string }
): { name: string; scope: string[]; settings: { foreground?: string; fontStyle?: string } } {
  return { name, scope, settings };
}

function buildApp(c: DarkColors, a: Dank16): object {
  const ansi = (slot: number): string => a[`color${slot}`].dark as string;
  return {
    schemaVersion: 1,
    base: "dark",
    tokens: {
      "--background": c.background,
      "--editor-surface": c.surface_container_lowest,
      "--foreground": c.on_background,
      "--card": c.surface_container,
      "--card-foreground": c.on_surface,
      "--popover": c.surface_container_high,
      "--popover-foreground": c.on_surface,
      "--primary": c.primary,
      "--primary-foreground": c.on_primary,
      "--secondary": c.surface_container_high,
      "--secondary-foreground": c.on_surface,
      "--muted": c.surface_container,
      "--muted-foreground": c.on_surface_variant,
      "--accent": c.surface_container_highest,
      "--accent-foreground": c.primary,
      "--border": withAlpha(c.on_surface, 0.12),
      "--floating-border": withAlpha(c.primary, 0.28),
      "--menu-separator": withAlpha(c.on_surface, 0.1),
      "--input": withAlpha(c.on_surface, 0.18),
      "--ring": c.primary,
      "--chart-1": ansi(1),
      "--chart-2": ansi(2),
      "--chart-3": ansi(3),
      "--chart-4": ansi(4),
      "--chart-5": ansi(5),
      "--sidebar": c.surface_container_low,
      "--sidebar-foreground": c.on_surface,
      "--sidebar-primary": c.primary,
      "--sidebar-primary-foreground": c.on_primary,
      "--sidebar-accent": c.surface_container_high,
      "--sidebar-accent-foreground": c.primary,
      "--sidebar-border": withAlpha(c.on_surface, 0.08),
      "--sidebar-ring": c.primary,
      "--worktree-sidebar": c.surface_container_lowest,
      "--worktree-sidebar-foreground": c.on_surface,
      "--worktree-sidebar-accent": c.surface_container_high,
      "--worktree-sidebar-accent-foreground": c.primary,
      "--worktree-sidebar-border": withAlpha(c.on_surface, 0.08),
      "--worktree-sidebar-section-divider": withAlpha(c.on_surface, 0.1),
      "--worktree-sidebar-ring": c.primary,
      "--worktree-sidebar-active": withAlpha(c.primary, 0.14),
      "--worktree-sidebar-active-border": withAlpha(c.primary, 0.55),
      "--host-badge": withAlpha(c.secondary, 0.16),
      "--host-badge-foreground": c.secondary,
      "--tab-bar": c.surface_container_low,
      "--tab-active": c.surface_container,
      "--tab-active-foreground": c.on_surface,
      "--tab-inactive": c.surface_container_low,
      "--tab-inactive-foreground": c.on_surface_variant,
      "--split-divider": withAlpha(c.on_surface, 0.12),
      "--split-divider-hover": c.primary,
      "--chat-user-message": withAlpha(c.surface_container_high, 0.88),
      "--chat-bold-foreground": c.on_surface,
      "--chat-muted-foreground": c.on_surface_variant,
      "--chat-inline-code": withAlpha(c.on_surface, 0.11),
      "--chat-inline-code-foreground": c.primary,
      "--chat-inline-code-border": "transparent",
      "--chat-code-block": withAlpha(c.surface_container_lowest, 0.86),
      "--chat-selection": withAlpha(c.primary, 0.34),
      "--chat-selection-foreground": c.on_background,
      "--text-link": c.primary,
      "--theme-accent-foreground": c.on_primary,
      "--editor-selection": withAlpha(c.secondary, 0.24),
      "--diff-added": ansi(2),
      "--diff-added-background": withAlpha(ansi(2), 0.11),
      "--diff-added-emphasis": withAlpha(ansi(2), 0.22),
      "--diff-added-gutter": withAlpha(ansi(2), 0.34),
      "--diff-removed": c.error,
      "--diff-removed-background": withAlpha(c.error, 0.12),
      "--diff-removed-emphasis": withAlpha(c.error, 0.24),
      "--diff-removed-gutter": withAlpha(c.error, 0.36),
      "--git-decoration-added": ansi(2),
      "--git-decoration-modified": ansi(3),
      "--git-decoration-deleted": c.error,
      "--git-decoration-renamed": c.secondary,
      "--git-decoration-untracked": c.primary,
      "--git-decoration-copied": ansi(6),
      "--git-decoration-ignored": c.on_surface_variant
    },
    tokenColors: [
      rule("Comments", ["comment", "punctuation.definition.comment"], {
        foreground: c.on_surface_variant,
        fontStyle: "italic"
      }),
      rule("Doc comments", ["comment.block.documentation", "storage.type.class.jsdoc", "entity.name.tag.jsdoc"], {
        foreground: c.secondary,
        fontStyle: "italic"
      }),
      rule("Keywords and storage", ["keyword", "keyword.operator", "storage", "storage.type", "storage.modifier"], {
        foreground: c.tertiary
      }),
      rule(
        "Types and classes",
        [
          "entity.name.type",
          "entity.name.class",
          "entity.name.interface",
          "entity.name.namespace",
          "entity.other.inherited-class",
          "support.type",
          "support.class"
        ],
        { foreground: c.primary }
      ),
      rule("Strings", ["string", "punctuation.definition.string", "markup.inline.raw", "markup.raw"], {
        foreground: ansi(2)
      }),
      rule("Functions", ["entity.name.function", "support.function", "meta.function-call"], {
        foreground: c.secondary
      }),
      rule("Decorators", ["meta.decorator", "entity.name.function.decorator", "punctuation.decorator"], {
        foreground: ansi(3),
        fontStyle: "italic"
      }),
      rule(
        "Constants and numbers",
        ["constant", "constant.numeric", "constant.language", "support.constant", "variable.other.constant"],
        { foreground: ansi(3) }
      ),
      rule("Variables and identifiers", ["variable", "entity.name", "meta.identifier"], {
        foreground: c.on_surface
      }),
      rule("Language variables", ["variable.language", "variable.language.this", "variable.language.self"], {
        foreground: c.error,
        fontStyle: "italic"
      }),
      rule("Parameters", ["variable.parameter"], { foreground: c.primary, fontStyle: "italic" }),
      rule("Properties and JSON keys", ["variable.other.property", "meta.object-literal.key", "support.type.property-name.json"], {
        foreground: ansi(6)
      }),
      rule("Tags", ["entity.name.tag"], { foreground: ansi(2) }),
      rule("Attributes", ["entity.other.attribute-name"], { foreground: c.primary, fontStyle: "italic" }),
      rule("Headings", ["markup.heading", "entity.name.section"], { foreground: c.primary, fontStyle: "bold" }),
      rule("Links", ["markup.underline.link", "string.other.link"], {
        foreground: c.primary,
        fontStyle: "underline"
      }),
      rule("Bold", ["markup.bold"], { fontStyle: "bold" }),
      rule("Italic", ["markup.italic"], { fontStyle: "italic" }),
      rule("Escapes and regex", ["constant.character.escape", "string.regexp"], { foreground: c.primary }),
      rule("Inserted", ["markup.inserted"], { foreground: ansi(2) }),
      rule("Deleted and invalid", ["markup.deleted", "invalid"], { foreground: c.error }),
      rule("Punctuation", ["punctuation", "meta.brace"], { foreground: c.outline })
    ]
  };
}

function buildTerminal(c: DarkColors, a: Dank16): object {
  const ansi = (slot: number): string => a[`color${slot}`].dark as string;
  return {
    schemaVersion: 1,
    mode: "dark",
    terminal: {
      foreground: c.on_background,
      background: c.surface_container_lowest,
      cursor: c.primary,
      black: c.surface_container,
      brightBlack: c.outline,
      red: c.error,
      brightRed: ansi(9),
      green: ansi(2),
      brightGreen: ansi(10),
      yellow: ansi(3),
      brightYellow: ansi(11),
      blue: ansi(4),
      brightBlue: ansi(12),
      magenta: ansi(5),
      brightMagenta: ansi(13),
      cyan: ansi(6),
      brightCyan: ansi(14),
      white: c.on_background,
      brightWhite: ansi(15)
    }
  };
}

function hostErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return null;
  }
  const code = error.code;
  return typeof code === "string" ? code : null;
}

async function applyDms(orca: OrcaWorkerApi, options?: { force?: boolean }): Promise<string> {
  if (!options?.force && !(await isDmsAutoSyncEnabled(orca))) {
    return "DMS auto-sync is paused";
  }
  const palette = readDms();
  if ("unavailable" in palette) {
    if (palette.unavailable !== lastUnavailable) {
      lastUnavailable = palette.unavailable;
      orca.log(`DMS colors unavailable: ${palette.unavailable}`);
    }
    return `DMS colors unavailable: ${palette.unavailable}`;
  }
  lastUnavailable = null;
  const app = JSON.stringify(buildApp(palette.c, palette.a));
  const terminal = JSON.stringify(buildTerminal(palette.c, palette.a));
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { revision } = await orca.host.call("appearance.read", {});
      await orca.host.call("appearance.apply", { expectedRevision: revision, app, terminal });
      return "Applied DMS wallpaper palette";
    } catch (error) {
      // Another writer changed the appearance between read and apply; one re-read is enough.
      if (attempt === 0 && hostErrorCode(error) === "conflict") {
        continue;
      }
      const msg = error instanceof Error ? error.message : String(error);
      orca.log(`DMS palette not applied: ${msg}`);
      return `DMS palette not applied: ${msg}`;
    }
  }
  return "DMS palette not applied";
}

export default function activate(orca: OrcaWorkerApi): void {
  // Orca keeps a worker alive only for plugins that contribute a hook or status bar item; this
  // observe-only hook is what keeps the wallpaper palette in sync without any command.
  disposables.push(orca.hooks.on("workspace.create.after", () => undefined));

  disposables.push(
    orca.commands.register("cycle-theme", async () => {
      const currentId = await getActiveThemeId(orca);
      const currentIndex = THEME_PRESETS.findIndex((p) => p.id === currentId);
      const next = THEME_PRESETS[(currentIndex + 1) % THEME_PRESETS.length];
      const appJson = fs.readFileSync(path.join(PLUGIN_ROOT, next.appPath), "utf8");
      const terminalJson = fs.readFileSync(path.join(PLUGIN_ROOT, next.terminalPath), "utf8");
      const result = await applyAppearancePayload(orca, appJson, terminalJson);
      if (!result.ok) {
        orca.log(`Failed to switch theme to ${next.title}: ${result.message}`);
        return `Failed to switch theme: ${result.message}`;
      }
      try {
        await orca.host.call("settings.set", { key: SETTING_ACTIVE_THEME, value: next.id });
      } catch {
        // Ignore if settings:own was not granted.
      }
      await updateThemeSwitcherBar(orca, next);
      if (result.strippedBackground) {
        orca.log(`Switched to ${next.title} (colors applied; animated background is selected in Settings -> Appearance)`);
      } else {
        orca.log(`Switched to ${next.title}`);
      }
      return `Switched to ${next.title}`;
    })
  );

  disposables.push(
    orca.commands.register("toggle-dms-sync", async () => {
      const enabled = await isDmsAutoSyncEnabled(orca);
      const next = !enabled;
      await orca.host.call("settings.set", { key: SETTING_DMS_AUTO_SYNC, value: next });
      await updateStatusBar(orca, next);
      if (next) {
        const res = await applyDms(orca, { force: true });
        orca.log(`DMS auto-sync enabled (${res})`);
        return `Nightwave DMS auto-sync enabled: ${res}`;
      }
      orca.log("DMS auto-sync paused; static Nightwave themes will not be overwritten");
      return "Nightwave DMS auto-sync paused";
    })
  );

  disposables.push(
    orca.commands.register("sync-dms-now", async () => {
      return applyDms(orca, { force: true });
    })
  );

  void syncStatusBar(orca);
  void getActiveThemeId(orca).then((id) => updateThemeSwitcherBar(orca, getPresetById(id)));
  void applyDms(orca);
  // Polls the stat of the file, so it also fires when DMS creates it for the first time.
  fs.watchFile(DMS_COLORS, { interval: 2000 }, () => {
    if (pending !== undefined) {
      clearTimeout(pending);
    }
    pending = setTimeout(() => {
      pending = undefined;
      void syncStatusBar(orca);
      void applyDms(orca);
    }, DEBOUNCE_MS);
    pending.unref?.();
  });
}

export function deactivate(): void {
  fs.unwatchFile(DMS_COLORS);
  if (pending !== undefined) {
    clearTimeout(pending);
    pending = undefined;
  }
  while (disposables.length > 0) {
    disposables.pop()?.dispose();
  }
}
