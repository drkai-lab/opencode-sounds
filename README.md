# opencode-sounds

Subtle, Apple-flavored sound notifications for [opencode](https://opencode.ai).

Ever tab away while opencode works, then come back and squint at the terminal, wondering: *"Is it still thinking? Did it finish? Did it need something from me?"*

This plugin gives you a quiet answer. Three small, carefully shaped sounds let you know — without making you watch the screen — whether opencode finished what you asked, ran into a problem, or is politely waiting for you to make a decision.

- **日本語版はこちら** → [README.ja.md](./README.ja.md)
- **中文版在这里** → [README.zh-CN.md](./README.zh-CN.md)

## The three sounds

| What happened            | Sound                    | Vibe                                    |
| ------------------------ | ------------------------ | --------------------------------------- |
| Task finished            | Bright rising chime      | A quiet "that's a wrap"                 |
| Something went wrong     | Soft low two-tone        | A gentle "hey, heads-up"                |
| Assistant asked you      | Friendly rising two-note | A polite "your turn!"                   |

Each sound is under a second long and deliberately quiet — designed to inform, not to startle.

## Installation

### Option 1 — npm plugin

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["opencode-sounds"]
}
```

Save that, restart opencode, done.

### Option 2 — from source (no npm)

```bash
git clone https://github.com/drkai-lab/opencode-sounds.git
cp opencode-sounds/src/index.ts ~/.config/opencode/plugins/sounds.ts
mkdir -p ~/.local/share/opencode/sounds
cp opencode-sounds/sounds/*.wav ~/.local/share/opencode/sounds/
```

Restart opencode. The plugin picks up the bundled `.wav` files from any of the usual spots, so you don't have to think about paths.

### Requirements

- Linux with `paplay` (PipeWire/PulseAudio) — the default player. The plugin silently does nothing if audio isn't available.
- The exact sound files only need to exist once; the plugin looks for them next to itself first, then in `~/.config/opencode/sounds` and `~/.local/share/opencode/sounds`.

## How it works

The plugin listens to opencode's event bus:

- `session.idle` → plays **complete** when a turn finishes,
- `session.error` → plays **error**,
- the `question` tool → plays **ask** when the assistant is waiting on you.

A few ergonomic touches are baked in:

- **Subagent sessions are ignored.** When opencode spawns a sub-agent in the middle of your task, you won't hear a "finished!" that's actually just the sidekick checking out early.
- **No sound overlap.** If a sound is already playing, a new one waits its turn.
- **Cooldown.** The same sound won't fire twice for the same session within ~900 ms, so a flurry of events stays quiet instead of beeping at you.
- **Click-free audio.** Every note has a soft attack and release, normalized to about -10 dBFS.

## Tuning

You can shape the behavior with environment variables:

| Variable                    | What it does                                        |
| --------------------------- | --------------------------------------------------- |
| `OPENCODE_SOUNDS_DISABLED`  | `1` to turn the plugin off completely               |
| `OPENCODE_SOUNDS_PLAYER`    | Override the player (default: `paplay`)             |
| `OPENCODE_SOUNDS_VOLUME`    | Passed to the player as `--volume` (e.g. `20000`)   |

## Sound design

No copyrighted Apple audio is used. The three sounds are synthesized from scratch — pure sine waves with a hint of harmonics, wrapped in smooth envelopes — so they're *inspired by* that clean, friendly Apple feel without taking anything from it. Regenerate them any time:

```bash
python3 scripts/generate-sounds.py
```

## Development

```bash
npm install        # installs esbuild (dev only)
npm run build      # bundles src/index.ts -> dist/index.js
```

The plugin has no runtime dependencies.

## License

[MIT](./LICENSE)
