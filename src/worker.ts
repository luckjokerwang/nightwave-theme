import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { OrcaWorkerApi } from "orca/worker";

/** DMS writes the palette derived from the current wallpaper here. */
const DMS_COLORS = path.join(os.homedir(), ".local", "state", "dms", "dms-colors.json");
/** Coalesce the burst of writes DMS makes while it rewrites the file. */
const DEBOUNCE_MS = 300;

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

function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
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
      "--editor-surface": c.background,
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
      "--border": c.outline_variant,
      "--floating-border": c.outline,
      "--menu-separator": c.outline_variant,
      "--input": c.outline_variant,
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
      "--sidebar-border": c.outline_variant,
      "--sidebar-ring": c.primary,
      "--worktree-sidebar": c.surface_container_lowest,
      "--worktree-sidebar-foreground": c.on_surface,
      "--worktree-sidebar-accent": c.surface_container_high,
      "--worktree-sidebar-accent-foreground": c.primary,
      "--worktree-sidebar-border": c.surface_container_low,
      "--worktree-sidebar-section-divider": c.outline_variant,
      "--worktree-sidebar-ring": c.primary,
      "--worktree-sidebar-active": c.surface_container_high,
      "--worktree-sidebar-active-border": c.primary,
      "--host-badge": c.surface_container_high,
      "--host-badge-foreground": c.primary,
      "--tab-bar": c.surface_container_low,
      "--tab-active": c.surface_container,
      "--tab-active-foreground": c.on_surface,
      "--tab-active-indicator": c.primary,
      "--tab-inactive": c.surface_container_low,
      "--tab-inactive-foreground": c.on_surface_variant,
      "--split-divider": c.outline_variant,
      "--split-divider-hover": c.primary,
      "--chat-user-message": c.surface_container_high,
      "--chat-bold-foreground": c.on_surface,
      "--chat-muted-foreground": c.on_surface_variant,
      "--chat-inline-code": c.surface_container,
      "--chat-inline-code-foreground": c.primary,
      "--chat-inline-code-border": c.outline_variant,
      "--chat-code-block": c.surface_container_low,
      "--chat-selection": c.surface_container_highest,
      "--chat-selection-foreground": c.on_surface,
      "--text-link": c.primary,
      "--theme-accent-foreground": c.on_primary,
      "--editor-selection": c.surface_container_highest,
      "--diff-added": ansi(2),
      "--diff-added-background": c.surface_container,
      "--diff-added-emphasis": c.surface_container_high,
      "--diff-added-gutter": c.surface_container_high,
      "--diff-removed": c.error,
      "--diff-removed-background": c.surface_container,
      "--diff-removed-emphasis": c.surface_container_high,
      "--diff-removed-gutter": c.surface_container_high,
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
      rule("Keywords and storage", ["keyword", "keyword.operator", "storage", "storage.type", "storage.modifier"], {
        foreground: c.tertiary
      }),
      rule(
        "Types and classes",
        [
          "entity.name.type",
          "entity.name.class",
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
      rule(
        "Constants and numbers",
        ["constant", "constant.numeric", "constant.language", "support.constant", "variable.other.constant"],
        { foreground: ansi(3) }
      ),
      rule("Variables and identifiers", ["variable", "entity.name", "meta.identifier"], {
        foreground: c.on_surface
      }),
      rule("Parameters", ["variable.parameter"], { foreground: c.primary, fontStyle: "italic" }),
      rule("Tags", ["entity.name.tag"], { foreground: ansi(2) }),
      rule("Attributes", ["entity.other.attribute-name"], { foreground: c.primary }),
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
      background: c.background,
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

async function applyDms(orca: OrcaWorkerApi): Promise<void> {
  const palette = readDms();
  if ("unavailable" in palette) {
    if (palette.unavailable !== lastUnavailable) {
      lastUnavailable = palette.unavailable;
      orca.log(`DMS colors unavailable: ${palette.unavailable}`);
    }
    return;
  }
  lastUnavailable = null;
  const app = JSON.stringify(buildApp(palette.c, palette.a));
  const terminal = JSON.stringify(buildTerminal(palette.c, palette.a));
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { revision } = await orca.host.call("appearance.read", {});
      await orca.host.call("appearance.apply", { expectedRevision: revision, app, terminal });
      return;
    } catch (error) {
      // Another writer changed the appearance between read and apply; one re-read is enough.
      if (attempt === 0 && hostErrorCode(error) === "conflict") {
        continue;
      }
      orca.log(`DMS palette not applied: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
  }
}

export default function activate(orca: OrcaWorkerApi): void {
  // Orca keeps a worker alive only for plugins that contribute a hook or status bar item; this
  // observe-only hook is what keeps the wallpaper palette in sync without any command.
  orca.hooks.on("workspace.create.after", () => undefined);
  void applyDms(orca);
  // Polls the stat of the file, so it also fires when DMS creates it for the first time.
  fs.watchFile(DMS_COLORS, { interval: 2000 }, () => {
    if (pending !== undefined) {
      clearTimeout(pending);
    }
    pending = setTimeout(() => {
      pending = undefined;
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
}
