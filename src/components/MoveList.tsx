import { useEffect, useRef } from 'react'
import { CLASS_COLOR, type MoveClass } from '../lib/coach'

const SYMBOL: Partial<Record<MoveClass, string>> = {
  inaccuracy: '?!',
  mistake: '?',
  blunder: '??',
}

export function MoveList({
  moves,
  marks,
  startPly = 0,
}: {
  moves: string[]
  marks?: (MoveClass | undefined)[]
  startPly?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight })
  }, [moves.length])

  const rows: { n: number; w?: number; b?: number }[] = []
  for (let i = 0; i < moves.length; i++) {
    const ply = startPly + i
    const n = Math.floor(ply / 2) + 1
    if (ply % 2 === 0 || rows.length === 0) rows.push({ n })
    rows[rows.length - 1][ply % 2 === 0 ? 'w' : 'b'] = i
  }

  const cell = (i?: number) => {
    if (i === undefined) return <span className="mv" />
    const m = marks?.[i]
    return (
      <span className="mv" style={m && SYMBOL[m] ? { color: CLASS_COLOR[m], fontWeight: 700 } : undefined}>
        {moves[i]}
        {m && SYMBOL[m]}
      </span>
    )
  }

  return (
    <div className="movelist" ref={ref}>
      {rows.length === 0 && <div className="muted">No moves yet</div>}
      {rows.map((r) => (
        <div key={r.n} className="mvrow">
          <span className="mvn">{r.n}.</span>
          {r.w === undefined ? <span className="mv">…</span> : cell(r.w)}
          {cell(r.b)}
        </div>
      ))}
    </div>
  )
}
