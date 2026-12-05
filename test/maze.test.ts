import { describe, it, expect } from 'vitest'
import { generateMaze, hashSeed, createRng, isConnected, mazePath } from '../src/core/maze'

describe('generateMaze', () => {
  it('is deterministic for the same seed', () => {
    const a = generateMaze(10, 10, 'seed-1')
    const b = generateMaze(10, 10, 'seed-1')
    expect(a).toEqual(b)
  })
  it('differs for different seeds', () => {
    const a = generateMaze(10, 10, 'a')
    const b = generateMaze(10, 10, 'b')
    expect(a.cells.map(c => JSON.stringify(c.walls))).not.toEqual(b.cells.map(c => JSON.stringify(c.walls)))
  })
  it('has a path from start to goal', () => {
    const m = generateMaze(12, 12, 42)
    const path = mazePath(m)
    expect(path.length).toBeGreaterThan(0)
    expect(path[0]).toEqual(m.start)
    expect(path[path.length - 1]).toEqual(m.goal)
  })
  it('accepts numeric seeds', () => {
    const m = generateMaze(8, 8, 123)
    expect(m.cells.length).toBe(64)
  })
  it('throws on too-small maze', () => {
    expect(() => generateMaze(1, 1, 1)).toThrow()
  })
})

describe('hashSeed / createRng', () => {
  it('hashSeed is stable', () => {
    expect(hashSeed('hello')).toBe(hashSeed('hello'))
    expect(hashSeed('hello')).not.toBe(hashSeed('world'))
  })
  it('createRng produces values in [0,1)', () => {
    const rng = createRng(7)
    for (let i = 0; i < 100; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('isConnected', () => {
  it('returns false for non-adjacent cells', () => {
    const m = generateMaze(5, 5, 1)
    expect(isConnected(m, { x: 0, y: 0 }, { x: 2, y: 0 })).toBe(false)
  })
})
