import type { Maze } from './maze.js'
import { cellAt } from './maze.js'
import type { FlagSet, FlagState } from './flags.js'
import { initialFlagState, isConnectedWithFlags, gateBetween } from './flags.js'

export type MoveDir = 'n' | 'e' | 's' | 'w'

export interface GameState {
  maze: Maze
  flags: FlagSet
  player: { x: number; y: number }
  flagState: FlagState
  moves: number
  won: boolean
}

const DIR_DELTA: Record<MoveDir, { dx: number; dy: number }> = {
  n: { dx: 0, dy: -1 },
  e: { dx: 1, dy: 0 },
  s: { dx: 0, dy: 1 },
  w: { dx: -1, dy: 0 },
}

export function createGame(maze: Maze, flags: FlagSet): GameState {
  return {
    maze,
    flags,
    player: { ...maze.start },
    flagState: initialFlagState(flags),
    moves: 0,
    won: false,
  }
}

export function isAtGoal(state: GameState): boolean {
  return state.player.x === state.maze.goal.x && state.player.y === state.maze.goal.y
}

export function canMove(state: GameState, dir: MoveDir): boolean {
  if (state.won) return false
  const d = DIR_DELTA[dir]
  const nx = state.player.x + d.dx
  const ny = state.player.y + d.dy
  if (!cellAt(state.maze, nx, ny)) return false
  return isConnectedWithFlags(state.maze, state.flags, state.flagState, state.player, { x: nx, y: ny })
}

export function move(state: GameState, dir: MoveDir): GameState {
  if (state.won) return state
  if (!canMove(state, dir)) return state
  const d = DIR_DELTA[dir]
  const player = { x: state.player.x + d.dx, y: state.player.y + d.dy }
  const won = player.x === state.maze.goal.x && player.y === state.maze.goal.y
  return { ...state, player, moves: state.moves + 1, won }
}

export function toggleFlag(state: GameState, id: string): GameState {
  if (state.won) return state
  const gate = state.flags.gates.find(g => g.id === id)
  if (!gate) return state
  const flagState = { ...state.flagState, [id]: !state.flagState[id] }
  return { ...state, flagState }
}

export function toggleGateAt(state: GameState, x: number, y: number, dir: 'n' | 'e' | 's' | 'w'): GameState {
  // toggle the gate on the edge between (x,y) and the neighbor in dir
  const d = DIR_DELTA[dir]
  const nx = x + d.dx
  const ny = y + d.dy
  const gate = gateBetween(state.flags, { x, y }, { x: nx, y: ny })
  if (!gate) return state
  return toggleFlag(state, gate.id)
}

export function reset(state: GameState): GameState {
  return createGame(state.maze, state.flags)
}
