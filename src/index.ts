import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import type { Plugin } from "@opencode-ai/plugin"

const SOUNDS = ["complete", "error", "ask"] as const
type SoundName = (typeof SOUNDS)[number]

function soundDirs(): string[] {
  const candidates = [
    new URL("../sounds/", import.meta.url).pathname,
    join(homedir(), ".config/opencode/sounds"),
    join(homedir(), ".local/share/opencode/sounds"),
  ]
  return [...new Set(candidates)]
}

function resolveSoundDir(): string | null {
  for (const dir of soundDirs()) {
    if (SOUNDS.every((n) => existsSync(join(dir, `${n}.wav`)))) return dir
  }
  return null
}

export const SoundPlugin: Plugin = async ({ client, $ }) => {
  const dir = resolveSoundDir()
  const disabled = process.env.OPENCODE_SOUNDS_DISABLED === "1"
  const player = process.env.OPENCODE_SOUNDS_PLAYER || "paplay"
  const volume = process.env.OPENCODE_SOUNDS_VOLUME

  const pendingQuestions = new Set<string>()
  const lastPlay: Record<string, { name: string; at: number }> = {}
  let playing = false

  const play = async (name: SoundName) => {
    if (disabled || playing || !dir) return
    playing = true
    try {
      const file = join(dir, `${name}.wav`)
      if (volume) {
        await $`${player} --volume=${volume} ${file}`.quiet()
      } else {
        await $`${player} ${file}`.quiet()
      }
    } catch {
      // no audio output available — stay quiet
    } finally {
      playing = false
    }
  }

  const isTopLevel = async (sessionID?: string) => {
    if (!sessionID) return true
    try {
      const session = await client.session.get({ path: { id: sessionID } })
      return !session.parentID
    } catch {
      return true
    }
  }

  const cooldown = (sessionID: string, name: string, ms = 900) => {
    const prev = lastPlay[sessionID]
    if (prev && prev.name === name && Date.now() - prev.at < ms) return false
    lastPlay[sessionID] = { name, at: Date.now() }
    return true
  }

  return {
    event: async ({ event }) => {
      try {
        if (event.type === "message.part.updated") {
          const part = event.properties.part
          if (part.type === "tool" && part.tool === "question") {
            const status = (part.state as { status?: string }).status
            if (status === "pending" || status === "running") {
              pendingQuestions.add(part.sessionID)
            } else if (status === "completed" || status === "error") {
              pendingQuestions.delete(part.sessionID)
            }
          }
          return
        }

        if (event.type === "session.error") {
          const id = event.properties.sessionID
          if (!(await isTopLevel(id))) return
          if (cooldown(id ?? "global", "error")) await play("error")
          return
        }

        if (event.type === "session.idle") {
          const id = event.properties.sessionID
          if (!(await isTopLevel(id))) return
          if (pendingQuestions.has(id)) {
            pendingQuestions.delete(id)
            if (cooldown(id, "ask")) await play("ask")
          } else if (cooldown(id, "complete")) {
            await play("complete")
          }
          return
        }
      } catch {
        // never let a sound failure break the session
      }
    },
  }
}
