import { describe, it, expect } from 'vitest'
import { generateMaze } from '../src/core/maze'
import { generateFlags, initialFlagState, isConnectedWithFlags, mazePathWithFlags, gateBetween, edgeKey } from '../src/core/flags'

describe('generateFlags', () => {
  it('is deterministic for same seed', () => {
    const m = generateMaze(8, 8, 'seed')
    const a = generateFlags(m, 'flags', 4)
    const b = generateFlags(m, 'flags', 4)
    expect(a.gates).toEqual(b.gates)
  })
  it('places gates on open edges', () => {
    const m = generateMaze(10, 10, 's')
    const f = generateFlags(m, 'f', 5)
    for (const g of f.gates) {
      const cell = m.cells[g.y * m.width + g.x]
      if (g.dir === 'e') expect(cell.walls.e).toBe(false)
      else expect(cell.walls.s).toBe(false)
    }
  })
  it('respects count limit and unique edges', () => {
    const m = generateMaze(6, 6, 's')
    const f = generateFlags(m, 'f', 100)
    const keys = f.gates.map(g => edgeKey(g.x, g.y, g.dir))
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('isConnectedWithFlags', () => {
  it('blocks gated edge when flag off, allows when on', () => {
    const m = generateMaze(6, 6, 's')
    const f = generateFlags(m, 'f', 3)
    const g = f.gates[0]
    const state = initialFlagState(f)
    const a = { x: g.x, y: g.y }
    const b = g.dir === 'e' ? { x: g.x + 1, y: g.y } : { x: g.x, y: g.y + 1 }
    expect(isConnectedWithFlags(m, f, state, a, b)).toBe(false)
    state[g.id] = true
    expect(isConnectedWithFlags(m, f, state, a, b)).toBe(true)
  })
  it('gateBetween finds gate on edge', () => {
    const m = generateMaze(6, 6, 's')
    const f = generateFlags(m, 'f', 3)
    const g = f.gates[0]
    const a = { x: g.x, y: g.y }
    const b = g.dir === 'e' ? { x: g.x + 1, y: g.y } : { x: g.x, y: g.y + 1 }
    expect(gateBetween(f, a, b)?.id).toBe(g.id)
    expect(gateBetween(f, b, a)?.id).toBe(g.id)
  })
})

describe('mazePathWithFlags', () => {
  it('finds path when all flags on', () => {
    const m = generateMaze(8, 8, 's')
    const f = generateFlags(m, 'f', 4)
    const state = initialFlagState(f)
    for (const g of f.gates) state[g.id] = true
    const path = mazePathWithFlags(m, f, state)
    expect(path.length).toBeGreaterThan(0)
    expect(path[0]).toEqual(m.start)
    expect(path[path.length - 1]).toEqual(m.goal)
  })
  it('may block path when flags off (or still find one)', () => {
    const m = generateMaze(8, 8, 's')
    const f = generateFlags(m, 'f', 4)
    const state = initialFlagState(f)
    const path = mazePathWithFlags(m, f, state)
    expect(Array.isArray(path)).toBe(true)
  })
})
