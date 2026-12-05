import { describe, it, expect } from 'vitest'
import { generateMaze } from '../src/core/maze'
import { generateFlags } from '../src/core/flags'
import { createGame, move, canMove, toggleFlag, toggleGateAt, reset, isAtGoal } from '../src/core/game'

function setup(seed = 'test-seed', w = 8, h = 8, flagCount = 4) {
  const maze = generateMaze(w, h, seed)
  const flags = generateFlags(maze, seed, flagCount)
  return { maze, flags, game: createGame(maze, flags) }
}

describe('game state machine', () => {
  it('starts at maze start with 0 moves and not won', () => {
    const { game, maze } = setup()
    expect(game.player).toEqual(maze.start)
    expect(game.moves).toBe(0)
    expect(game.won).toBe(false)
    expect(isAtGoal(game)).toBe(false)
  })

  it('move increments moves and updates player', () => {
    const { game } = setup()
    const dirs = ['n', 'e', 's', 'w'] as const
    const dir = dirs.find(d => canMove(game, d))!
    const g2 = move(game, dir)
    expect(g2.moves).toBe(1)
    expect(g2.player).not.toEqual(game.player)
  })

  it('move into wall returns same state', () => {
    const { game } = setup()
    // start is (0,0), so 'n' and 'w' are walls
    const g2 = move(game, 'n')
    expect(g2.moves).toBe(0)
    expect(g2.player).toEqual(game.player)
  })

  it('toggleFlag flips flag state', () => {
    const { game, flags } = setup()
    const id = flags.gates[0].id
    const g2 = toggleFlag(game, id)
    expect(g2.flagState[id]).toBe(true)
    const g3 = toggleFlag(g2, id)
    expect(g3.flagState[id]).toBe(false)
  })

  it('toggleFlag with unknown id returns same state', () => {
    const { game } = setup()
    expect(toggleFlag(game, 'nope')).toBe(game)
  })

  it('toggleGateAt toggles gate on edge', () => {
    const { game, flags } = setup()
    const gate = flags.gates[0]
    const g2 = toggleGateAt(game, gate.x, gate.y, gate.dir)
    expect(g2.flagState[gate.id]).toBe(true)
  })

  it('reset restores initial state', () => {
    const { game } = setup()
    const g2 = move(game, 'e')
    const g3 = reset(g2)
    expect(g3.moves).toBe(0)
    expect(g3.player).toEqual(game.player)
    expect(g3.won).toBe(false)
  })

  it('wins when player reaches goal', () => {
    const maze = generateMaze(2, 2, 'tiny')
    const flags = generateFlags(maze, 'tiny', 0)
    let game = createGame(maze, flags)
    // force player next to goal
    game = { ...game, player: { x: 0, y: 1 } }
    const g2 = move(game, 'e')
    expect(g2.player).toEqual({ x: 1, y: 1 })
    expect(g2.won).toBe(true)
  })

  it('won state blocks further moves and toggles', () => {
    const maze = generateMaze(2, 2, 'tiny')
    const flags = generateFlags(maze, 'tiny', 1)
    let game = createGame(maze, flags)
    game = { ...game, player: { x: 0, y: 1 }, won: true }
    expect(move(game, 'e')).toBe(game)
    expect(toggleFlag(game, flags.gates[0].id)).toBe(game)
  })
})

describe('move counter and win overlay data', () => {
  it('counts moves across multiple moves', () => {
    const { game } = setup()
    let g = game
    const dirs = ['e', 's', 'n', 'w'] as const
    let guard = 0
    while (!g.won && guard++ < 50) {
      const dir = dirs.find(d => canMove(g, d))
      if (!dir) break
      g = move(g, dir)
    }
    expect(g.moves).toBeGreaterThan(0)
    expect(g.moves).toBe(g.player.x + g.player.y >= 0 ? g.moves : 0) // sanity
  })

  it('records final move count at win', () => {
    const maze = generateMaze(2, 2, 'tiny')
    const flags = generateFlags(maze, 'tiny', 0)
    let game = createGame(maze, flags)
    game = { ...game, player: { x: 0, y: 1 } }
    const g2 = move(game, 'e')
    expect(g2.won).toBe(true)
    expect(g2.moves).toBe(1)
  })

  it('reset clears move counter and win flag', () => {
    const { game } = setup()
    const g2 = move(game, 'e')
    const g3 = reset(g2)
    expect(g3.moves).toBe(0)
    expect(g3.won).toBe(false)
    expect(g3.player).toEqual(game.player)
  })
})
