import { RELEASE_TERMINALS } from "./terminal.config.ts"

/** Best guess from the environment: does this terminal report key releases? */
export function reportsKeyReleases(env: Readonly<Record<string, string | undefined>>): boolean {
  if (env.TMUX !== undefined || (env.TERM ?? "").startsWith("screen")) return false
  const program = (env.TERM_PROGRAM ?? "").toLowerCase()
  const term = (env.TERM ?? "").toLowerCase()
  return (
    RELEASE_TERMINALS.termPrograms.some((name) => program === name) ||
    RELEASE_TERMINALS.terms.some((name) => term === name) ||
    RELEASE_TERMINALS.envFlags.some((flag) => env[flag] !== undefined)
  )
}
