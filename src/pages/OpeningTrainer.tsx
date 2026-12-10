import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import type { Arrow } from 'react-chessboard'
import type { Opening } from '../data/openings'
import { buildTree, lineLength, type BookNode } from '../lib/openingTree'
import { PlayBoard } from '../components/PlayBoard'
import { MoveList } from '../components/MoveList'
import { PROGRESS_KEY, recordLineCompletion, save, useStored, type OpeningProgress } from '../lib/storage'
import { navigate } from '../lib/router'

const AUTO = '__auto__'

function replay(moves: string[]) {
  const c = new Chess()
  for (const m of moves) c.move(m)
  return c
}

function sanToSquares(fen: string, san: string) {
  const c = new Chess(fen)
  const m = c.move(san)
  return { from: m.from, to: m.to }
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function OpeningTrainer({ opening }: { opening: Opening }) {
  const tree = useMemo(() => buildTree(opening), [opening])
  const [progress] = useStored<OpeningProgress>(PROGRESS_KEY, {})
  const [hintMode, setHintMode] = useStored<boolean>('opening-hints', true)
  const done = progress[opening.id] ?? {}

  const [lineChoice, setLineChoice] = useState<string>(AUTO)
  const [history, setHistory] = useState<string[]>([])
  const [target, setTarget] = useState<string>(() => opening.lines[0].id)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [wrong, setWrong] = useState<{ fen: string; from: string; to: string; san: string } | null>(null)
  const wrongTimer = useRef<number | undefined>(undefined)

  const orientation = opening.color === 'w' ? 'white' : 'black'

  /** prefer lines not completed yet */
  const preferLine = (ids: string[]) => {
    const fresh = ids.filter((id) => !done[id])
    return pickRandom(fresh.length ? fresh : ids)
  }

  const restart = (choice = lineChoice) => {
    window.clearTimeout(wrongTimer.current)
    setHistory([])
    setMistakes(0)
    setFinished(false)
    setRevealed(false)
    setWrong(null)
    setTarget(choice === AUTO ? preferLine(opening.lines.map((l) => l.id)) : choice)
  }

  // new opening selected → fresh start
  useEffect(() => {
    setLineChoice(AUTO)
    restart(AUTO)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opening.id])

  const chess = useMemo(() => replay(history), [history])
  const fen = chess.fen()
  const node: BookNode | null = useMemo(() => {
    let n: BookNode | undefined = tree
    for (const san of history) {
      n = n?.children.find((c) => c.san === san)
      if (!n) return null
    }
    return n ?? null
  }, [tree, history])

  const userTurn = chess.turn() === opening.color
  const lastMove = useMemo(() => {
    const h = chess.history({ verbose: true })
    const l = h[h.length - 1]
    return l ? { from: l.from, to: l.to } : null
  }, [chess])

  // completion check
  useEffect(() => {
    if (finished || !node) return
    const atEnd = history.length >= lineLength(opening, target) || node.children.length === 0
    if (atEnd && history.length > 0) {
      setFinished(true)
      recordLineCompletion(opening.id, target, mistakes)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history])

  // computer plays the book move for the other side
  useEffect(() => {
    if (finished || userTurn || !node || node.children.length === 0) return
    const t = window.setTimeout(() => {
      let child = node.children.find((c) => c.lineIds.includes(target))
      if (!child) {
        const fresh = node.children.filter((c) => c.lineIds.some((id) => !done[id]))
        child = pickRandom(fresh.length ? fresh : node.children)
        setTarget(preferLine(child.lineIds))
      }
      setHistory((h) => [...h, child!.san!])
    }, 450)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, finished, target])

  const expected = useMemo(() => {
    if (!node || !userTurn || finished) return []
    const main = node.children.find((c) => c.lineIds.includes(target))
    return main ? [main, ...node.children.filter((c) => c !== main)] : node.children
  }, [node, userTurn, finished, target])

  const onMove = (from: string, to: string, promotion?: string) => {
    if (!userTurn || finished || wrong) return false
    const c = new Chess(fen)
    let mv
    try {
      mv = c.move({ from, to, promotion })
    } catch {
      return false
    }
    const child = node?.children.find((ch) => ch.san === mv.san)
    if (child) {
      if (!child.lineIds.includes(target)) setTarget(preferLine(child.lineIds))
      setRevealed(false)
      setHistory((h) => [...h, mv.san])
      return true
    }
    // not a book move → show it briefly, then take it back
    setMistakes((m) => m + 1)
    setRevealed(true)
    setWrong({ fen: c.fen(), from, to, san: mv.san })
    wrongTimer.current = window.setTimeout(() => setWrong(null), 1100)
    return true
  }

  const stepBack = () => {
    const isUserPly = (i: number) => (i % 2 === 0) === (opening.color === 'w')
    let i = history.length - 1
    while (i >= 0 && !isUserPly(i)) i--
    if (i < 0) return
    setHistory(history.slice(0, i))
    setFinished(false)
    setWrong(null)
  }

  const showHints = (hintMode || revealed) && !wrong
  const arrows: Arrow[] = showHints
    ? expected.map((c, i) => {
        const { from, to } = sanToSquares(fen, c.san!)
        return { startSquare: from, endSquare: to, color: i === 0 ? 'rgba(46,157,76,0.85)' : 'rgba(66,165,245,0.6)' }
      })
    : []

  const wrongStyles = wrong
    ? { [wrong.from]: { background: 'rgba(229,57,53,0.45)' }, [wrong.to]: { background: 'rgba(229,57,53,0.7)' } }
    : undefined

  const lastComment = node?.comment
  const lastSan = history[history.length - 1]
  const targetLine = opening.lines.find((l) => l.id === target)

  const continueVsEngine = () => {
    save('play-setup', { moves: history, color: opening.color, from: `${opening.name} – ${targetLine?.name}` })
    navigate('/play')
  }

  return (
    <div className="trainer">
      <div className="board-col">
        <PlayBoard
          fen={wrong ? wrong.fen : fen}
          orientation={orientation}
          interactive={userTurn && !finished && !wrong}
          onMove={onMove}
          arrows={arrows}
          lastMove={wrong ? null : lastMove}
          squareStyles={wrongStyles}
        />
      </div>

      <div className="side-col">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>{opening.name}</h2>
              <div className="muted">
                {opening.eco} · you play {opening.color === 'w' ? 'White' : 'Black'}
              </div>
            </div>
          </div>
          <div className="row gap">
            <select
              value={lineChoice}
              onChange={(e) => {
                setLineChoice(e.target.value)
                restart(e.target.value)
              }}
            >
              <option value={AUTO}>Auto – new lines first</option>
              {opening.lines.map((l) => (
                <option key={l.id} value={l.id}>
                  {done[l.id] ? '✓ ' : ''}
                  {l.name}
                </option>
              ))}
            </select>
            <label className="toggle">
              <input type="checkbox" checked={hintMode} onChange={(e) => setHintMode(e.target.checked)} />
              Show hints
            </label>
          </div>
        </div>

        <div className={`panel coach ${wrong ? 'bad' : finished ? 'ok' : ''}`}>
          {finished ? (
            <>
              <h3>✓ Line complete: {targetLine?.name}</h3>
              <p>
                {mistakes === 0 ? 'Flawless – no wrong moves!' : `${mistakes} wrong move${mistakes > 1 ? 's' : ''} on the way.`} Saved to
                your progress.
              </p>
              <div className="row gap wrap">
                <button className="primary" onClick={() => restart(AUTO)}>
                  Next line
                </button>
                <button onClick={() => restart(target)}>Repeat this line</button>
                <button onClick={continueVsEngine}>Play on vs engine</button>
              </div>
            </>
          ) : wrong ? (
            <>
              <h3>✗ {wrong.san} is not in this opening</h3>
              <p>Taking it back… look at the green arrow.</p>
            </>
          ) : userTurn ? (
            <>
              <h3>Your move</h3>
              {showHints && expected[0] ? (
                <p>
                  <b>{expected[0].san}</b>
                  {expected[0].comment ? ` – ${expected[0].comment}` : ''}
                  {expected.length > 1 && (
                    <span className="muted"> (also book: {expected.slice(1).map((c) => c.san).join(', ')})</span>
                  )}
                </p>
              ) : (
                <p className="muted">Find the book move. Stuck?</p>
              )}
              {!showHints && (
                <button onClick={() => setRevealed(true)}>Show hint</button>
              )}
            </>
          ) : (
            <h3 className="muted">Opponent is thinking…</h3>
          )}
          {lastSan && lastComment && !finished && (
            <p className="last-comment">
              <span className="muted">Last move {lastSan}:</span> {lastComment}
            </p>
          )}
        </div>

        <div className="panel">
          <div className="row between">
            <span className="muted">
              Line: <b>{targetLine?.name}</b>
            </span>
            <span className="muted">Wrong moves: {mistakes}</span>
          </div>
          <MoveList moves={history} />
          <div className="row gap">
            <button onClick={stepBack} disabled={history.length === 0}>
              ↶ Step back
            </button>
            <button onClick={() => restart()}>⟲ Restart</button>
          </div>
        </div>
      </div>
    </div>
  )
}
