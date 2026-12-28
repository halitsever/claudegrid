/** Reads the output of `git worktree list` and writes the commands that remove the chosen ones. */
export interface Worktree { path: string; branch: string | null; locked: boolean; prunable: boolean; main: boolean }

export function parseWorktrees(text: string): Worktree[] {
  const lines = text.replace(/\r/g, '').split('\n')
  const found: Omit<Worktree, 'main'>[] = []
  if (lines.some((l) => l.startsWith('worktree '))) {
    for (const line of lines) {
      const last = found[found.length - 1]
      if (line.startsWith('worktree ')) found.push({ path: line.slice(9), branch: null, locked: false, prunable: false })
      else if (!last) continue
      else if (line.startsWith('branch ')) last.branch = line.slice(7).replace(/^refs\/heads\//, '')
      else if (/^locked\b/.test(line)) last.locked = true
      else if (/^prunable\b/.test(line)) last.prunable = true
    }
  } else {
    for (const line of lines) {
      const bare = /^\s*(\S.*?)\s+\(bare\)\s*$/.exec(line)
      const m = /^\s*(\S.*?)\s+[0-9a-f]{7,64}\s+(?:\[(.+)\]|\(detached HEAD\))((?:\s+(?:locked|prunable))*)\s*$/.exec(line)
      if (bare) found.push({ path: bare[1], branch: null, locked: false, prunable: false })
      else if (m) found.push({ path: m[1], branch: m[2] ?? null, locked: m[3].includes('locked'), prunable: m[3].includes('prunable') })
    }
  }
  /** Git always lists the main worktree first, and it can't be removed. */
  return found.map((w, i) => ({ ...w, main: i === 0 }))
}

/** Windows paths get double quotes, which cmd, PowerShell and Git Bash all read. */
export function quote(value: string): string {
  if (/^[\w@%+=:,./-]+$/.test(value)) return value
  return /^[A-Za-z]:[\\/]/.test(value) ? `"${value}"` : `'${value.replace(/'/g, `'\\''`)}'`
}

export function removeCommands(all: Worktree[], chosen: Set<string>, withBranch: boolean): string[] {
  if (!all.length) return []
  const git = `git -C ${quote(all[0].path)}`
  const pick = all.filter((w) => !w.main && chosen.has(w.path))
  const out: string[] = []
  /** The records of missing folders have to go first, or git still counts their branch as used. */
  if (pick.some((w) => w.prunable)) out.push(`${git} worktree prune`)
  for (const w of pick) {
    const steps: string[] = []
    if (!w.prunable) {
      if (w.locked) steps.push(`${git} worktree unlock ${quote(w.path)}`)
      steps.push(`${git} worktree remove ${quote(w.path)}`)
    }
    if (withBranch && w.branch) steps.push(`${git} branch -d ${quote(w.branch)}`)
    if (steps.length) out.push(steps.join(' && '))
  }
  return out
}
