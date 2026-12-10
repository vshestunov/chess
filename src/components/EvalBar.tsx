import { formatScore, winPct } from '../lib/coach'

/** Vertical evaluation bar. score/mate are from White's perspective. */
export function EvalBar({
  score,
  mate,
  orientation,
}: {
  score: number | null
  mate: number | null
  orientation: 'w' | 'b'
}) {
  const white = score === null ? 50 : winPct(score)
  const label = score === null ? '–' : formatScore(score, mate)
  return (
    <div className={`evalbar ${orientation === 'b' ? 'flip' : ''}`} title="Engine evaluation (White's view)">
      <div className="evalbar-white" style={{ height: `${white}%` }} />
      <span className="evalbar-label">{label}</span>
    </div>
  )
}
