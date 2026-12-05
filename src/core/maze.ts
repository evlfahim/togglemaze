export interface MazeCell {
  x: number
  y: number
  walls: { n: boolean; e: boolean; s: boolean; w: boolean }
}

export interface Maze {
  width: number
  height: number
  cells: MazeCell[]
  start: { x: number; y: number }
  goal: { x: number; y: number }
}

// Deterministic PRNG (mulberry32)
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashSeed(str: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function generateMaze(width: number, height: number, seed: number | string): Maze {
  if (width < 2 || height < 2) throw new Error('Maze must be at least 2x2')
  const s = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0
  const rng = createRng(s)

  const cells: MazeCell[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      cells.push({ x, y, walls: { n: true, e: true, s: true, w: true } })
    }
  }
  const idx = (x: number, y: number) => y * width + x

  // Recursive backtracker (iterative)
  const visited = new Set<number>()
  const stack: number[] = [0]
  visited.add(0)
  while (stack.length > 0) {
    const cur = stack[stack.length - 1]
    const cx = cells[cur].x
    const cy = cells[cur].y
    const neighbors: { nx: number; ny: number; dir: 'n' | 'e' | 's' | 'w' }[] = []
    if (cy > 0 && !visited.has(idx(cx, cy - 1))) neighbors.push({ nx: cx, ny: cy - 1, dir: 'n' })
    if (cx < width - 1 && !visited.has(idx(cx + 1, cy))) neighbors.push({ nx: cx + 1, ny: cy, dir: 'e' })
    if (cy < height - 1 && !visited.has(idx(cx, cy + 1))) neighbors.push({ nx: cx, ny: cy + 1, dir: 's' })
    if (cx > 0 && !visited.has(idx(cx - 1, cy))) neighbors.push({ nx: cx - 1, ny: cy, dir: 'w' })
    if (neighbors.length === 0) {
      stack.pop()
      continue
    }
    const pick = neighbors[Math.floor(rng() * neighbors.length)]
    const ni = idx(pick.nx, pick.ny)
    const c = cells[cur]
    const n = cells[ni]
    if (pick.dir === 'n') { c.walls.n = false; n.walls.s = false }
    if (pick.dir === 'e') { c.walls.e = false; n.walls.w = false }
    if (pick.dir === 's') { c.walls.s = false; n.walls.n = false }
    if (pick.dir === 'w') { c.walls.w = false; n.walls.e = false }
    visited.add(ni)
    stack.push(ni)
  }

  // Remove a few extra walls to create loops (~8%)
  const extra = Math.floor(width * height * 0.08)
  for (let i = 0; i < extra; i++) {
    const x = Math.floor(rng() * width)
    const y = Math.floor(rng() * height)
    const dirs = ['e', 's'] as const
    const d = dirs[Math.floor(rng() * dirs.length)]
    if (d === 'e' && x < width - 1) {
      cells[idx(x, y)].walls.e = false
      cells[idx(x + 1, y)].walls.w = false
    } else if (d === 's' && y < height - 1) {
      cells[idx(x, y)].walls.s = false
      cells[idx(x, y + 1)].walls.n = false
    }
  }

  return { width, height, cells, start: { x: 0, y: 0 }, goal: { x: width - 1, y: height - 1 } }
}

export function cellAt(maze: Maze, x: number, y: number): MazeCell | null {
  if (x < 0 || y < 0 || x >= maze.width || y >= maze.height) return null
  return maze.cells[y * maze.width + x]
}

export function isConnected(maze: Maze, a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) + Math.abs(dy) !== 1) return false
  const ca = cellAt(maze, a.x, a.y)
  const cb = cellAt(maze, b.x, b.y)
  if (!ca || !cb) return false
  if (dx === 1) return !ca.walls.e && !cb.walls.w
  if (dx === -1) return !ca.walls.w && !cb.walls.e
  if (dy === 1) return !ca.walls.s && !cb.walls.n
  return !ca.walls.n && !cb.walls.s
}

export function mazePath(maze: Maze): { x: number; y: number }[] {
  // BFS from start to goal
  const key = (x: number, y: number) => `${x},${y}`
  const prev = new Map<string, string>()
  const seen = new Set<string>([key(maze.start.x, maze.start.y)])
  const queue = [maze.start]
  while (queue.length > 0) {
    const cur = queue.shift()!
    if (cur.x === maze.goal.x && cur.y === maze.goal.y) break
    const dirs = [
      { dx: 0, dy: -1 }, { dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 },
    ]
    for (const d of dirs) {
      const nx = cur.x + d.dx
      const ny = cur.y + d.dy
      const nk = key(nx, ny)
      if (seen.has(nk)) continue
      if (!isConnected(maze, cur, { x: nx, y: ny })) continue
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
