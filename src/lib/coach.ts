import type { PvLine } from './engine'

export type MoveClass = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder'

/** Win probability (0–100) from a centipawn score, same curve Lichess uses. */
export function winPct(cp: number): number {
  const c = Math.max(-1000, Math.min(1000, cp))
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1)
}

export function classify(bestScore: number, moveScore: number): MoveClass {
  const drop = winPct(bestScore) - winPct(moveScore)
  if (drop <= 0.5 || moveScore >= bestScore) return 'best'
  if (drop < 5) return 'good'
  if (drop < 10) return 'inaccuracy'
  if (drop < 20) return 'mistake'
  return 'blunder'
}

export const CLASS_COLOR: Record<MoveClass, string> = {
  best: '#2e9d4c',
  good: '#8bc34a',
  inaccuracy: '#f2c037',
  mistake: '#f28c28',
  blunder: '#e53935',
}

export const CLASS_LABEL: Record<MoveClass, string> = {
  best: 'Best move',
  good: 'Good move',
  inaccuracy: 'Inaccuracy',
  mistake: 'Mistake',
  blunder: 'Blunder',
}

export interface PositionReview {
  fen: string
  best: PvLine
  /** every legal move, keyed by UCI, with score from the mover's perspective */
  moves: Record<string, { score: number; mate: number | null; cls: MoveClass; pv: string[] }>
}

export function buildReview(fen: string, lines: PvLine[]): PositionReview | null {
  if (!lines.length) return null
  const best = lines.reduce((a, b) => (b.score > a.score ? b : a), lines[0])
  const moves: PositionReview['moves'] = {}
  for (const l of lines) {
    moves[l.move] = { score: l.score, mate: l.mate, cls: classify(best.score, l.score), pv: l.pv }
  }
  return { fen, best, moves }
}

export function formatScore(score: number, mate: number | null): string {
  if (mate !== null) return mate > 0 ? `#${mate}` : `#-${Math.abs(mate)}`
  const v = score / 100
  return (v > 0 ? '+' : '') + v.toFixed(2)
}
