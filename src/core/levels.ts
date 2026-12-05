export interface Level {
  id: string
  name: string
  width: number
  height: number
  seed: string
  flagCount: number
}

export const LEVELS: Level[] = [
  { id: 'easy', name: 'Easy', width: 8, height: 8, seed: 'togglemaze-easy', flagCount: 3 },
  { id: 'medium', name: 'Medium', width: 12, height: 12, seed: 'togglemaze-medium', flagCount: 5 },
  { id: 'hard', name: 'Hard', width: 16, height: 16, seed: 'togglemaze-hard', flagCount: 8 },
]

export function getLevel(id: string): Level | null {
  return LEVELS.find(l => l.id === id) ?? null
}

export function parseSeedFromUrl(url: string): { level: string | null; seed: string | null } {
  try {
    const u = new URL(url, 'http://localhost')
    const params = u.searchParams
    return { level: params.get('level'), seed: params.get('seed') }
  } catch {
    return { level: null, seed: null }
  }
}

export function buildShareUrl(base: string, levelId: string, seed: string): string {
  const u = new URL(base, 'http://localhost')
  u.searchParams.set('level', levelId)
  u.searchParams.set('seed', seed)
  return u.toString()
}

export function levelToParams(level: Level): { level: string; seed: string } {
  return { level: level.id, seed: level.seed }
}
