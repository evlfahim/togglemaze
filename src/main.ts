import './style.css'
import { generateMaze } from './core/maze'
import { generateFlags } from './core/flags'
import { LEVELS, getLevel, parseSeedFromUrl, buildShareUrl } from './core/levels'
import type { GameState } from './core/game'
import { createGame, move, toggleFlag, reset } from './core/game'
import type { MoveDir } from './core/game'

const CELL = 40

const urlParams = parseSeedFromUrl(window.location.href)
const initialLevel = (urlParams.level && getLevel(urlParams.level)) || getLevel('medium')!
const initialSeed = urlParams.seed ?? initialLevel.seed

let currentLevelId = initialLevel.id
let currentSeed = initialSeed

function newGame(levelId: string, seed: string): GameState {
  const level = getLevel(levelId) ?? getLevel('medium')!
  const maze = generateMaze(level.width, level.height, seed)
  const flags = generateFlags(maze, seed, level.flagCount)
  return createGame(maze, flags)
}

let state: GameState = newGame(currentLevelId, currentSeed)

function syncUrl(): void {
  const url = buildShareUrl(window.location.href.split('?')[0], currentLevelId, currentSeed)
  window.history.replaceState(null, '', url)
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}

function renderMaze(): SVGSVGElement {
  const maze = state.maze
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', `0 0 ${maze.width * CELL} ${maze.height * CELL}`)
  svg.setAttribute('class', 'maze-svg')
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `Maze ${maze.width} by ${maze.height}`)

  for (const c of maze.cells) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('x', String(c.x * CELL))
    rect.setAttribute('y', String(c.y * CELL))
    rect.setAttribute('width', String(CELL))
    rect.setAttribute('height', String(CELL))
    rect.setAttribute('class', 'cell')
    rect.setAttribute('data-x', String(c.x))
    rect.setAttribute('data-y', String(c.y))
    rect.setAttribute('tabindex', '0')
    rect.setAttribute('role', 'button')
    rect.setAttribute('aria-label', `Cell ${c.x},${c.y}`)
    svg.appendChild(rect)
  }

  for (const c of maze.cells) {
    const x = c.x * CELL, y = c.y * CELL
    const add = (x1: number, y1: number, x2: number, y2: number) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.setAttribute('x1', String(x1)); line.setAttribute('y1', String(y1))
      line.setAttribute('x2', String(x2)); line.setAttribute('y2', String(y2))
      line.setAttribute('class', 'wall')
      svg.appendChild(line)
    }
    if (c.walls.n) add(x, y, x + CELL, y)
    if (c.walls.w) add(x, y, x, y + CELL)
    if (c.y === maze.height - 1 && c.walls.s) add(x, y + CELL, x + CELL, y + CELL)
    if (c.x === maze.width - 1 && c.walls.e) add(x + CELL, y, x + CELL, y + CELL)
  }
  for (const c of maze.cells) {
    const x = c.x * CELL, y = c.y * CELL
    if (c.walls.s && c.y < maze.height - 1) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.setAttribute('x1', String(x)); line.setAttribute('y1', String(y + CELL))
      line.setAttribute('x2', String(x + CELL)); line.setAttribute('y2', String(y + CELL))
      line.setAttribute('class', 'wall')
      svg.appendChild(line)
    }
    if (c.walls.e && c.x < maze.width - 1) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.setAttribute('x1', String(x + CELL)); line.setAttribute('y1', String(y))
      line.setAttribute('x2', String(x + CELL)); line.setAttribute('y2', String(y + CELL))
      line.setAttribute('class', 'wall')
      svg.appendChild(line)
    }
  }

  for (const g of state.flags.gates) {
    const x = g.x * CELL, y = g.y * CELL
    const on = state.flagState[g.id]
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    if (g.dir === 'e') {
      line.setAttribute('x1', String(x + CELL)); line.setAttribute('y1', String(y + 6))
      line.setAttribute('x2', String(x + CELL)); line.setAttribute('y2', String(y + CELL - 6))
    } else {
      line.setAttribute('x1', String(x + 6)); line.setAttribute('y1', String(y + CELL))
      line.setAttribute('x2', String(x + CELL - 6)); line.setAttribute('y2', String(y + CELL))
    }
    line.setAttribute('class', `gate ${on ? 'gate-on' : 'gate-off'}`)
    line.setAttribute('data-gate', g.id)
    line.setAttribute('tabindex', '0')
    line.setAttribute('role', 'button')
    line.setAttribute('aria-label', `${g.label}: ${on ? 'open' : 'closed'}`)
    svg.appendChild(line)
  }

  const goal = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  goal.setAttribute('cx', String(state.maze.goal.x * CELL + CELL / 2))
  goal.setAttribute('cy', String(state.maze.goal.y * CELL + CELL / 2))
  goal.setAttribute('r', String(CELL * 0.28))
  goal.setAttribute('class', 'goal')
  svg.appendChild(goal)

  const player = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  player.setAttribute('cx', String(state.player.x * CELL + CELL / 2))
  player.setAttribute('cy', String(state.player.y * CELL + CELL / 2))
  player.setAttribute('r', String(CELL * 0.3))
  player.setAttribute('class', 'player')
  svg.appendChild(player)

  return svg
}

function moveToward(x: number, y: number): void {
  const dx = x - state.player.x
  const dy = y - state.player.y
  if (Math.abs(dx) + Math.abs(dy) !== 1) return
  const dir: MoveDir = dx === 1 ? 'e' : dx === -1 ? 'w' : dy === 1 ? 's' : 'n'
  state = move(state, dir)
  render()
}

function render(): void {
  const app = document.querySelector<HTMLDivElement>('#app')!
  app.innerHTML = ''

  const main = el('main', 'app')
  const header = el('header', 'header')
  header.appendChild(el('h1', undefined, 'ToggleMaze'))
  header.appendChild(el('p', 'tagline', 'Feature flags are the core mechanic.'))
  main.appendChild(header)

  const hud = el('div', 'hud')
  hud.appendChild(el('span', 'moves', `Moves: ${state.moves}`))
  const status = el('span', 'status', state.won ? 'You win!' : 'Reach the flag')
  status.setAttribute('aria-live', 'polite')
  hud.appendChild(status)
  const replay = el('button', 'replay', 'Replay')
  replay.addEventListener('click', () => { state = reset(state); render() })
  hud.appendChild(replay)
  main.appendChild(hud)

  const levelBar = el('div', 'level-bar')
  levelBar.appendChild(el('span', 'level-label', 'Level:'))
  for (const lvl of LEVELS) {
    const btn = el('button', `level-btn ${lvl.id === currentLevelId ? 'active' : ''}`, lvl.name)
    btn.setAttribute('aria-pressed', String(lvl.id === currentLevelId))
    btn.addEventListener('click', () => {
      currentLevelId = lvl.id
      currentSeed = lvl.seed
      state = newGame(currentLevelId, currentSeed)
      syncUrl()
      render()
    })
    levelBar.appendChild(btn)
  }
  const share = el('button', 'share', 'Share')
  share.addEventListener('click', async () => {
    syncUrl()
    try { await navigator.clipboard.writeText(window.location.href) } catch { /* ignore */ }
    share.textContent = 'Copied!'
    setTimeout(() => render(), 1200)
  })
  levelBar.appendChild(share)
  main.appendChild(levelBar)

  const board = el('div', 'board')
  const svg = renderMaze()
  board.appendChild(svg)
  if (state.won) {
    const overlay = el('div', 'win-overlay')
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-label', 'You win')
    overlay.appendChild(el('h2', 'win-title', 'You win!'))
    overlay.appendChild(el('p', 'win-moves', `Solved in ${state.moves} moves`))
    const again = el('button', 'win-replay', 'Play again')
    again.addEventListener('click', () => { state = reset(state); render() })
    overlay.appendChild(again)
    board.appendChild(overlay)
  }
  main.appendChild(board)

  // D-pad for touch / click
  const dpad = el('div', 'dpad')
  const up = el('button', 'dpad-btn dpad-up', '▲')
  const left = el('button', 'dpad-btn dpad-left', '◀')
  const right = el('button', 'dpad-btn dpad-right', '▶')
  const down = el('button', 'dpad-btn dpad-down', '▼')
  up.setAttribute('aria-label', 'Move up'); left.setAttribute('aria-label', 'Move left')
  right.setAttribute('aria-label', 'Move right'); down.setAttribute('aria-label', 'Move down')
  up.addEventListener('click', () => { state = move(state, 'n'); render() })
  down.addEventListener('click', () => { state = move(state, 's'); render() })
  left.addEventListener('click', () => { state = move(state, 'w'); render() })
  right.addEventListener('click', () => { state = move(state, 'e'); render() })
  dpad.append(up, left, right, down)
  main.appendChild(dpad)

  const panel = el('section', 'flag-panel')
  panel.appendChild(el('h2', undefined, 'Feature flags'))
  const list = el('div', 'flag-list')
  for (const g of state.flags.gates) {
    const btn = el('button', `flag-btn ${state.flagState[g.id] ? 'on' : ''}`)
    btn.setAttribute('aria-pressed', String(state.flagState[g.id]))
    btn.appendChild(el('span', 'flag-dot'))
    btn.appendChild(el('span', 'flag-label', g.label))
    btn.appendChild(el('span', 'flag-state', state.flagState[g.id] ? 'ON' : 'OFF'))
    btn.addEventListener('click', () => { state = toggleFlag(state, g.id); render() })
    list.appendChild(btn)
  }
  panel.appendChild(list)
  main.appendChild(panel)

  app.appendChild(main)

  // gate clicks / keyboard
  app.querySelectorAll<SVGLineElement>('.gate').forEach(line => {
    const id = line.getAttribute('data-gate')!
    line.addEventListener('click', () => { state = toggleFlag(state, id); render() })
    line.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state = toggleFlag(state, id); render() }
    })
  })

  // cell clicks: move toward adjacent cell
  app.querySelectorAll<SVGRectElement>('.cell').forEach(rect => {
    const x = Number(rect.getAttribute('data-x'))
    const y = Number(rect.getAttribute('data-y'))
    rect.addEventListener('click', () => moveToward(x, y))
    rect.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moveToward(x, y) }
    })
  })

  // swipe on board
  let touchStart: { x: number; y: number } | null = null
  board.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0]
    touchStart = { x: t.clientX, y: t.clientY }
  }, { passive: true })
  board.addEventListener('touchend', (e) => {
    if (!touchStart) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStart.x
    const dy = t.clientY - touchStart.y
    touchStart = null
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return // tap, not swipe
    const dir: MoveDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n')
    state = move(state, dir)
    render()
  }, { passive: true })
}

document.addEventListener('keydown', (e) => {
  const map: Record<string, MoveDir> = {
    ArrowUp: 'n', ArrowRight: 'e', ArrowDown: 's', ArrowLeft: 'w',
    w: 'n', d: 'e', s: 's', a: 'w',
    W: 'n', D: 'e', S: 's', A: 'w',
  }
  const dir = map[e.key]
  if (dir) { e.preventDefault(); state = move(state, dir); render() }
})

render()
