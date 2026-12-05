import type { Maze } from './maze.js'
import { createRng, hashSeed, cellAt } from './maze.js'

export type Dir = 'n' | 'e' | 's' | 'w'

export interface FlagGate {
  id: string
  label: string
  x: number
  y: number
  dir: Dir
}

export type FlagState = Record<string, boolean>

export interface FlagSet {
  gates: FlagGate[]
  // key: `${x},${y},${dir}` -> gate id
  byEdge: Map<string, string>
}

export function edgeKey(x: number, y: number, dir: Dir): string {
  return `${x},${y},${dir}`
}

const DIR_DELTA: Record<Dir, { dx: number; dy: number }> = {
  n: { dx: 0, dy: -1 },
  e: { dx: 1, dy: 0 },
  s: { dx: 0, dy: 1 },
  w: { dx: -1, dy: 0 },
}

// Generate flag gates on random interior walls of the maze.
export function generateFlags(maze: Maze, seed: number | string, count: number): FlagSet {
  const s = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0
  const rng = createRng(s ^ 0x9e3779b9)
  const edges: { x: number; y: number; dir: Dir }[] = []
  for (const cell of maze.cells) {
    if (cell.x < maze.width - 1 && !cell.walls.e) edges.push({ x: cell.x, y: cell.y, dir: 'e' })
    if (cell.y < maze.height - 1 && !cell.walls.s) edges.push({ x: cell.x, y: cell.y, dir: 's' })
  }
  // shuffle deterministically
  for (let i = edges.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[edges[i], edges[j]] = [edges[j], edges[i]]
  }
  const n = Math.min(count, edges.length)
  const gates: FlagGate[] = []
  const byEdge = new Map<string, string>()
  for (let i = 0; i < n; i++) {
    const e = edges[i]
    const id = `flag-${i + 1}`
    gates.push({ id, label: `Flag ${i + 1}`, x: e.x, y: e.y, dir: e.dir })
    byEdge.set(edgeKey(e.x, e.y, e.dir), id)
  }
  return { gates, byEdge }
}

export function initialFlagState(flags: FlagSet): FlagState {
  const state: FlagState = {}
  for (const g of flags.gates) state[g.id] = false
  return state
}

// Find the gate on the edge between a and b (if any).
export function gateBetween(flags: FlagSet, a: { x: number; y: number }, b: { x: number; y: number }): FlagGate | null {
  const dx = b.x - a.x
  const dy = b.y - a.y
  let x = a.x, y = a.y, dir: Dir
  if (dx === 1) { x = a.x; y = a.y; dir = 'e' }
  else if (dx === -1) { x = b.x; y = b.y; dir = 'e' }
  else if (dy === 1) { x = a.x; y = a.y; dir = 's' }
  else if (dy === -1) { x = b.x; y = b.y; dir = 's' }
  else return null
  const id = flags.byEdge.get(edgeKey(x, y, dir))
  if (!id) return null
  return flags.gates.find(g => g.id === id) ?? null
}

export function isConnectedWithFlags(
  maze: Maze,
  flags: FlagSet,
  state: FlagState,
  a: { x: number; y: number },
  b: { x: number; y: number },
): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) + Math.abs(dy) !== 1) return false
  const ca = cellAt(maze, a.x, a.y)
  const cb = cellAt(maze, b.x, b.y)
  if (!ca || !cb) return false
  if (dx === 1 && (ca.walls.e || cb.walls.w)) return false
  if (dx === -1 && (ca.walls.w || cb.walls.e)) return false
  if (dy === 1 && (ca.walls.s || cb.walls.n)) return false
  if (dy === -1 && (ca.walls.n || cb.walls.s)) return false
  const gate = gateBetween(flags, a, b)
  if (gate && !state[gate.id]) return false
  return true
}

export function mazePathWithFlags(
  maze: Maze,
  flags: FlagSet,
  state: FlagState,
): { x: number; y: number }[] {
  const key = (x: number, y: number) => `${x},${y}`
  const prev = new Map<string, string>()
  const seen = new Set<string>([key(maze.start.x, maze.start.y)])
  const queue = [maze.start]
  while (queue.length > 0) {
    const cur = queue.shift()!
    if (cur.x === maze.goal.x && cur.y === maze.goal.y) break
    for (const dir of ['n', 'e', 's', 'w'] as Dir[]) {
      const d = DIR_DELTA[dir]
      const nx = cur.x + d.dx
      const ny = cur.y + d.dy
      const nk = key(nx, ny)
      if (seen.has(nk)) continue
      if (!isConnectedWithFlags(maze, flags, state, cur, { x: nx, y: ny })) continue
      seen.add(nk)
      prev.set(nk, key(cur.x, cur.y))
      queue.push({ x: nx, y: ny })
    }
  }
  const goalKey = key(maze.goal.x, maze.goal.y)
  if (!seen.has(goalKey)) return []
  const path: { x: number; y: number }[] = []
  let cur = goalKey
  while (cur !== key(maze.start.x, maze.start.y)) {
    const [x, y] = cur.split(',').map(Number)
    path.push({ x, y })
    cur = prev.get(cur)!
  }
  path.push(maze.start)
  return path.reverse()
}
