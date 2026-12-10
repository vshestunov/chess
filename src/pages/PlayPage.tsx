import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Chess, type Color, type Square } from 'chess.js'
import type { Arrow } from 'react-chessboard'
import { PlayBoard } from '../components/PlayBoard'
import { MoveList } from '../components/MoveList'
import { EvalBar } from '../components/EvalBar'
import { engine } from '../lib/engine'
import {
  buildReview,
  CLASS_COLOR,
  CLASS_LABEL,
  formatScore,
  type MoveClass,
  type PositionReview,
} from '../lib/coach'
import { GAMES_KEY, load, remove, useStored, type GameRecord } from '../lib/storage'

interface GameState {
  moves: string[]
  color: Color
  level: number
  /** classification of each ply (user plies only) */
  marks: (MoveClass | undefined)[]
  takebacks: number
  from?: string
  /** number of plies that came from an opening (not graded) */
  bookPlies: number
  saved?: boolean
}

interface Settings {
  coach: boolean
  showDanger: boolean
  gradeTargets: boolean
}

const SKILL = [0, 2, 5, 8, 11, 14, 17, 20]
const MOVETIME = [150, 250, 400, 600, 800, 1000, 1300, 1600]
const LEVEL_NAMES = ['Beginner', 'Novice', 'Casual', 'Club', 'Strong club', 'Expert', 'Master', 'Maximum']
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

const newGame = (color: Color, level: number, moves: string[] = [], from?: string): GameState => ({
  moves,
  color,
  level,
  marks: [],
  takebacks: 0,
  from,
  bookPlies: moves.length,
})

function replay(moves: string[]) {
  const c = new Chess()
  for (const m of moves) c.move(m)
  return c
}

function uciToSan(fen: string, uci: string): string {
  try {
    const c = new Chess(fen)
    return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san
  } catch {
    return uci
  }
}

function resultText(c: Chess, userColor: Color): string {
  if (c.isCheckmate()) return c.turn() === userColor ? 'You were checkmated' : 'Checkmate – you won!'
  if (c.isStalemate()) return 'Draw by stalemate'
  if (c.isThreefoldRepetition()) return 'Draw by repetition'
  if (c.isInsufficientMaterial()) return 'Draw – insufficient material'
  if (c.isDraw()) return 'Draw (50-move rule)'
  return ''
}

/** User pieces that are attacked and either undefended or attacked by something cheaper. */
function hangingPieces(c: Chess, color: Color): string[] {
  const enemy: Color = color === 'w' ? 'b' : 'w'
  const out: string[] = []
  for (const row of c.board())
    for (const p of row) {
      if (!p || p.color !== color || p.type === 'k') continue
      const attackers = c.attackers(p.square as Square, enemy)
      if (!attackers.length) continue
      const defended = c.attackers(p.square as Square, color).length > 0
      const cheapest = Math.min(...attackers.map((s) => VALUE[c.get(s)!.type]))
      if (!defended || cheapest < VALUE[p.type]) out.push(p.square)
    }
  return out
}

export function PlayPage() {
  const [game, setGame] = useStored<GameState>('trainer-current', newGame('w', 3))
  const [settings, setSettings] = useStored<Settings>('trainer-settings', {
    coach: true,
    showDanger: true,
    gradeTargets: true,
  })
  const [, setGames] = useStored<GameRecord[]>(GAMES_KEY, [])

  const [review, setReview] = useState<PositionReview | null>(null)
  const [feedback, setFeedback] = useState<{
    cls: MoveClass
    san: string
    bestSan: string
    bestScore: string
    moveScore: string
    blocking: boolean
  } | null>(null)
  const [hold, setHold] = useState(false)
  const [hint, setHint] = useState(false)
  const [engineThinking, setEngineThinking] = useState(false)
  const [setupColor, setSetupColor] = useState<Color>(game.color)
  const [setupLevel, setSetupLevel] = useState(game.level)

  const chess = useMemo(() => replay(game.moves), [game.moves])
  const fen = chess.fen()
  const posKey = game.moves.join(' ')
  const posRef = useRef(posKey)
  posRef.current = posKey
  const reviewPromise = useRef<{ fen: string; p: Promise<PositionReview | null> } | null>(null)

  const userTurn = chess.turn() === game.color
  const over = chess.isGameOver()

  // continuation from an opening line
  useEffect(() => {
    const setup = load<{ moves: string[]; color: Color; from: string } | null>('play-setup', null)
    if (setup) {
      remove('play-setup')
      engine.cancelAll()
      setGame(newGame(setup.color, game.level, setup.moves, setup.from))
      setSetupColor(setup.color)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const requestReview = useCallback((f: string) => {
    if (reviewPromise.current?.fen === f) return reviewPromise.current.p
    const c = new Chess(f)
    const n = c.moves().length
    const p = engine
      .search({ fen: f, go: 'go depth 14 movetime 2500', options: { MultiPV: Math.max(1, n), 'Skill Level': 20 } })
      .then((r) => (r ? buildReview(f, r.lines) : null))
    reviewPromise.current = { fen: f, p }
    return p
  }, [])

  // Coach: analyse every position where it is the user's turn
  useEffect(() => {
    setReview(null)
    setHint(false)
    if (!userTurn || over) return
    if (!settings.coach) return
    const key = posKey
    requestReview(fen).then((r) => {
      if (posRef.current === key && r) setReview(r)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posKey, settings.coach])

  // Engine plays its move
  useEffect(() => {
    if (userTurn || over || hold) return
    const key = posKey
    setEngineThinking(true)
    engine
      .search({
        fen,
        go: `go movetime ${MOVETIME[game.level - 1]}`,
        options: { MultiPV: 1, 'Skill Level': SKILL[game.level - 1] },
      })
      .then((r) => {
        if (posRef.current !== key) return
        setEngineThinking(false)
        if (!r?.bestmove) return
        const san = uciToSan(fen, r.bestmove)
        setGame((g) => (g.moves.join(' ') === key ? { ...g, moves: [...g.moves, san] } : g))
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posKey, hold, game.color])

  // Save finished games
  useEffect(() => {
    if (!over || game.saved) return
    const counts: Record<string, number> = {}
    for (const m of game.marks) if (m) counts[m] = (counts[m] ?? 0) + 1
    const c = replay(game.moves)
    c.setHeader('White', game.color === 'w' ? 'You' : `Stockfish L${game.level}`)
    c.setHeader('Black', game.color === 'b' ? 'You' : `Stockfish L${game.level}`)
    const rec: GameRecord = {
      date: new Date().toISOString(),
      color: game.color,
      level: game.level,
      result: resultText(c, game.color),
      moves: Math.ceil(game.moves.length / 2),
      counts,
      takebacks: game.takebacks,
      pgn: c.pgn(),
    }
    setGames((gs) => [rec, ...gs].slice(0, 100))
    setGame((g) => ({ ...g, saved: true }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over])

  const onMove = (from: string, to: string, promotion?: string) => {
    if (!userTurn || over || hold) return false
    const before = fen
    const c = new Chess(before)
    let mv
    try {
      mv = c.move({ from, to, promotion })
    } catch {
      return false
    }
    const ply = game.moves.length
    const key = [...game.moves, mv.san].join(' ')
    setGame((g) => ({ ...g, moves: [...g.moves, mv.san] }))
    setFeedback(null)

    if (!settings.coach) return true
    setHold(true)
    const uci = mv.from + mv.to + (mv.promotion ?? '')
    requestReview(before).then((r) => {
      if (posRef.current !== key) return
      const graded = r?.moves[uci]
      if (!r || !graded) {
        setHold(false)
        return
      }
      setGame((g) => {
        const marks = [...g.marks]
        marks[ply] = graded.cls
        return { ...g, marks }
      })
      const blocking = graded.cls === 'mistake' || graded.cls === 'blunder'
      setFeedback({
        cls: graded.cls,
        san: mv.san,
        bestSan: uciToSan(before, r.best.move),
        bestScore: formatScore(r.best.score, r.best.mate),
        moveScore: formatScore(graded.score, graded.mate),
        blocking,
      })
      if (!blocking) setHold(false)
    })
    return true
  }

  const takeBack = () => {
    engine.cancelAll()
    reviewPromise.current = null
    const isUserPly = (i: number) => (i % 2 === 0) === (game.color === 'w')
    let i = game.moves.length - 1
    while (i >= game.bookPlies && !isUserPly(i)) i--
    if (i < game.bookPlies) return
    setGame((g) => ({
      ...g,
      moves: g.moves.slice(0, i),
      marks: g.marks.slice(0, i),
      takebacks: g.takebacks + 1,
      saved: false,
    }))
    setFeedback(null)
    setHold(false)
    setEngineThinking(false)
  }

  const continueAfterMistake = () => {
    setFeedback(null)
    setHold(false)
  }

  const startNew = () => {
    engine.cancelAll()
    reviewPromise.current = null
    setFeedback(null)
    setHold(false)
    setEngineThinking(false)
    setGame(newGame(setupColor, setupLevel))
  }

  // ───────── board decorations ─────────
  const arrows: Arrow[] = []
  if (hint && review) {
    arrows.push({
      startSquare: review.best.move.slice(0, 2),
      endSquare: review.best.move.slice(2, 4),
      color: 'rgba(46,157,76,0.85)',
    })
  }

  const squareStyles: Record<string, CSSProperties> = {}
  if (settings.showDanger && userTurn && !over) {
    for (const sq of hangingPieces(chess, game.color)) {
      squareStyles[sq] = { boxShadow: 'inset 0 0 0 4px rgba(229,57,53,0.9)' }
    }
  }

  const targetColor =
    settings.coach && settings.gradeTargets && review
      ? (uci: string) => {
          const m = review.moves[uci]
          return m ? CLASS_COLOR[m.cls] : undefined
        }
      : undefined

  const lastMove = useMemo(() => {
    const h = chess.history({ verbose: true })
    const l = h[h.length - 1]
    return l ? { from: l.from, to: l.to } : null
  }, [chess])

  // eval in White's perspective
  const evalWhite = review
    ? { score: game.color === 'w' ? review.best.score : -review.best.score, mate: review.best.mate === null ? null : game.color === 'w' ? review.best.mate : -review.best.mate }
    : null

  const counts: Record<string, number> = {}
  for (const m of game.marks) if (m) counts[m] = (counts[m] ?? 0) + 1

  let status: string
  if (over) status = resultText(chess, game.color)
  else if (feedback?.blocking) status = 'Coach paused the game'
  else if (hold) status = 'Coach is checking your move…'
  else if (!userTurn) status = engineThinking ? 'Engine is thinking…' : 'Engine to move'
  else if (settings.coach && !review) status = 'Your move (coach analysing…)'
  else status = 'Your move'

  return (
    <div className="trainer">
      <div className="board-col with-eval">
        <EvalBar score={evalWhite?.score ?? null} mate={evalWhite?.mate ?? null} orientation={game.color} />
        <div className="board-wrap">
          <PlayBoard
            fen={fen}
            orientation={game.color === 'w' ? 'white' : 'black'}
            interactive={userTurn && !over && !hold}
            onMove={onMove}
            arrows={arrows}
            lastMove={lastMove}
            squareStyles={squareStyles}
            targetColor={targetColor}
          />
        </div>
      </div>

      <div className="side-col">
        <div className={`panel coach ${feedback ? `fb-${feedback.cls}` : ''}`}>
          <h3>{status}</h3>
          {feedback && (
            <div className="feedback">
              <p>
                <span className="badge" style={{ background: CLASS_COLOR[feedback.cls] }}>
                  {CLASS_LABEL[feedback.cls]}
                </span>{' '}
                <b>{feedback.san}</b> ({feedback.moveScore})
                {feedback.cls !== 'best' && (
                  <>
                    {' '}
                    – best was <b>{feedback.bestSan}</b> ({feedback.bestScore})
                  </>
                )}
              </p>
              {feedback.blocking && (
                <div className="row gap">
                  <button className="primary" onClick={takeBack}>
                    ↶ Take back
                  </button>
                  <button onClick={continueAfterMistake}>Continue anyway</button>
                </div>
              )}
            </div>
          )}
          {!over && userTurn && !hold && (
            <div className="row gap wrap">
              <button onClick={() => setHint(true)} disabled={!review || hint}>
                💡 Hint
              </button>
              {hint && review && (
                <span className="muted">
                  Best: <b>{uciToSan(fen, review.best.move)}</b> ({formatScore(review.best.score, review.best.mate)})
                </span>
              )}
            </div>
          )}
          {settings.coach && settings.gradeTargets && (
            <div className="legend small">
              Select a piece – its moves are colored:
              {(['best', 'good', 'inaccuracy', 'mistake', 'blunder'] as MoveClass[]).map((c) => (
                <span key={c}>
                  <span className="dot" style={{ background: CLASS_COLOR[c] }} /> {CLASS_LABEL[c].replace(' move', '')}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="row between">
            <span className="muted small">
              {game.from ? `From: ${game.from} · ` : ''}You: {game.color === 'w' ? 'White' : 'Black'} · Level {game.level} (
              {LEVEL_NAMES[game.level - 1]})
            </span>
          </div>
          <MoveList moves={game.moves} marks={game.marks} />
          <div className="row gap wrap small">
            {(['inaccuracy', 'mistake', 'blunder'] as MoveClass[]).map((c) => (
              <span key={c}>
                <span className="dot" style={{ background: CLASS_COLOR[c] }} /> {counts[c] ?? 0} {CLASS_LABEL[c].toLowerCase()}
                {(counts[c] ?? 0) === 1 ? '' : 's'}
              </span>
            ))}
            <span className="muted">· {game.takebacks} takebacks</span>
          </div>
          <div className="row gap">
            <button onClick={takeBack} disabled={game.moves.length <= game.bookPlies}>
              ↶ Take back
            </button>
          </div>
        </div>

        <div className="panel">
          <h3>Settings</h3>
          <div className="row gap wrap">
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.coach}
                onChange={(e) => {
                  setSettings({ ...settings, coach: e.target.checked })
                  if (!e.target.checked) {
                    setHold(false)
                    setFeedback(null)
                  }
                }}
              />
              Coach (grade my moves)
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.gradeTargets}
                onChange={(e) => setSettings({ ...settings, gradeTargets: e.target.checked })}
              />
              Color move targets
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.showDanger}
                onChange={(e) => setSettings({ ...settings, showDanger: e.target.checked })}
              />
              Mark hanging pieces
            </label>
          </div>
          <h3>New game</h3>
          <div className="row gap wrap">
            <select value={setupColor} onChange={(e) => setSetupColor(e.target.value as Color)}>
              <option value="w">Play White</option>
              <option value="b">Play Black</option>
            </select>
            <select value={setupLevel} onChange={(e) => setSetupLevel(Number(e.target.value))}>
              {LEVEL_NAMES.map((n, i) => (
                <option key={n} value={i + 1}>
                  Level {i + 1} – {n}
                </option>
              ))}
            </select>
            <button className="primary" onClick={startNew}>
              Start
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
