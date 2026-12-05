import { describe, it, expect } from 'vitest'
import { generateMaze } from '../src/core/maze'
import { generateFlags, initialFlagState, mazePathWithFlags } from '../src/core/flags'
import { LEVELS } from '../src/core/levels'

describe('level solvability', () => {
  for (const level of LEVELS) {
    it(`${level.id}: solvable with all flags ON`, () => {
      const maze = generateMaze(level.width, level.height, level.seed)
      const flags = generateFlags(maze, level.seed, level.flagCount)
      const on = Object.fromEntries(flags.gates.map(g => [g.id, true]))
      const path = mazePathWithFlags(maze, flags, on)
      expect(path.length).toBeGreaterThan(0)
      expect(path[path.length - 1]).toEqual({ x: maze.goal.x, y: maze.goal.y })
    })
    it(`${level.id}: blocked with all flags OFF`, () => {
      const maze = generateMaze(level.width, level.height, level.seed)
      const flags = generateFlags(maze, level.seed, level.flagCount)
      const off = initialFlagState(flags)
      const path = mazePathWithFlags(maze, flags, off)
      expect(path.length).toBe(0)
    })
  }
})
