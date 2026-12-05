import './style.css'
import { generateMaze } from './core/maze'
import { generateFlags } from './core/flags'
import type { GameState } from './core/game'
import { createGame, move, toggleFlag, reset } from './core/game'

const SEED = 'togglemaze'
const WIDTH = 12
const HEIGHT = 12
const FLAG_COUNT = 5
const CELL = 40

const maze = generateMaze(WIDTH, HEIGHT, SEED)
const flags = generateFlags(maze, SEED, FLAG_COUNT)
let state: GameState = createGame(maze, flags)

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

  // background cells
  for (const c of maze.cells) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('x', String(c.x * CELL))
    rect.setAttribute('y', String(c.y * CELL))
    rect.setAttribute('width', String(CELL))
    rect.setAttribute('height', String(CELL))
    rect.setAttribute('class', 'cell')
    svg.appendChild(rect)
  }

  // walls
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
  // interior south/east walls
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

  // gates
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

  // goal
  const goal = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  goal.setAttribute('cx', String(state.maze.goal.x * CELL + CELL / 2))
  goal.setAttribute('cy', String(state.maze.goal.y * CELL + CELL / 2))
  goal.setAttribute('r', String(CELL * 0.28))
  goal.setAttribute('class', 'goal')
  svg.appendChild(goal)

  // player
  const player = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  player.setAttribute('cx', String(state.player.x * CELL + CELL / 2))
  player.setAttribute('cy', String(state.player.y * CELL + CELL / 2))
  player.setAttribute('r', String(CELL * 0.3))
  player.setAttribute('class', 'player')
  svg.appendChild(player)

  return svg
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
  hud.appendChild(el('span', 'status', state.won ? 'You win!' : 'Reach the flag'))
  const replay = el('button', 'replay', 'Replay')
  replay.addEventListener('click', () => { state = reset(state); render() })
  hud.appendChild(replay)
  main.appendChild(hud)

  const board = el('div', 'board')
  board.appendChild(renderMaze())
  main.appendChild(board)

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

  // gate clicks
  app.querySelectorAll<SVGLineElement>('.gate').forEach(line => {
    const id = line.getAttribute('data-gate')!
    line.addEventListener('click', () => { state = toggleFlag(state, id); render() })
    line.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state = toggleFlag(state, id); render() }
    })
  })
}

// keyboard controls (basic; step 6 expands)
document.addEventListener('keydown', (e) => {
  const map: Record<string, 'n' | 'e' | 's' | 'w'> = {
    ArrowUp: 'n', ArrowRight: 'e', ArrowDown: 's', ArrowLeft: 'w',
    w: 'n', d: 'e', s: 's', a: 'w',
  }
  const dir = map[e.key]
  if (dir) { e.preventDefault(); state = move(state, dir); render() }
})

render()
