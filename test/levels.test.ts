import { describe, it, expect } from 'vitest'
import { LEVELS, getLevel, parseSeedFromUrl, buildShareUrl, levelToParams } from '../src/core/levels'

describe('levels', () => {
  it('has three levels with increasing size', () => {
    expect(LEVELS.length).toBe(3)
    expect(LEVELS[0].width).toBeLessThan(LEVELS[1].width)
    expect(LEVELS[1].width).toBeLessThan(LEVELS[2].width)
  })
  it('getLevel returns level by id and null otherwise', () => {
    expect(getLevel('easy')?.name).toBe('Easy')
    expect(getLevel('nope')).toBeNull()
  })
  it('parseSeedFromUrl extracts level and seed', () => {
    const r = parseSeedFromUrl('http://x/?level=hard&seed=abc')
    expect(r.level).toBe('hard')
    expect(r.seed).toBe('abc')
  })
  it('parseSeedFromUrl returns nulls for missing params', () => {
    const r = parseSeedFromUrl('http://x/')
    expect(r.level).toBeNull()
    expect(r.seed).toBeNull()
  })
  it('buildShareUrl round-trips through parseSeedFromUrl', () => {
    const url = buildShareUrl('http://localhost/', 'medium', 'myseed')
    const r = parseSeedFromUrl(url)
    expect(r.level).toBe('medium')
    expect(r.seed).toBe('myseed')
  })
  it('levelToParams returns level id and seed', () => {
    const l = LEVELS[0]
    expect(levelToParams(l)).toEqual({ level: l.id, seed: l.seed })
  })
})
