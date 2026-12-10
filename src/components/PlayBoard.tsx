import { useMemo, useState, useEffect, type CSSProperties } from 'react'
import { Chess, type Square } from 'chess.js'
import { Chessboard, type Arrow } from 'react-chessboard'

export interface PlayBoardProps {
  fen: string
  orientation: 'white' | 'black'
  /** whether the user may move right now */
  interactive: boolean
  /** return true if the move was accepted */
  onMove: (from: string, to: string, promotion?: string) => boolean
  arrows?: Arrow[]
  lastMove?: { from: string; to: string } | null
  /** extra per-square styles (e.g. wrong-move flash) */
  squareStyles?: Record<string, CSSProperties>
  /** optional color for a candidate move (UCI) – used by the coach to grade targets */
  targetColor?: (uci: string) => string | undefined
}

export function PlayBoard({
  fen,
  orientation,
  interactive,
  onMove,
  arrows = [],
  lastMove,
  squareStyles,
  targetColor,
}: PlayBoardProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const chess = useMemo(() => new Chess(fen), [fen])

  useEffect(() => setSelected(null), [fen])

  const legalFrom = (sq: string) =>
    chess.moves({ square: sq as Square, verbose: true }) as { from: string; to: string; promotion?: string }[]

  const tryMove = (from: string, to: string) => {
    const mv = legalFrom(from).find((m) => m.to === to)
    if (!mv) return false
    return onMove(from, to, mv.promotion ? 'q' : undefined)
  }

  const ownPiece = (sq: string) => {
    const p = chess.get(sq as Square)
    return !!p && p.color === chess.turn()
  }

  const styles: Record<string, CSSProperties> = {}
  if (lastMove) {
    styles[lastMove.from] = { background: 'rgba(255, 213, 79, 0.45)' }
    styles[lastMove.to] = { background: 'rgba(255, 213, 79, 0.6)' }
  }
  if (chess.inCheck()) {
    const board = chess.board()
    for (const row of board)
      for (const p of row)
        if (p && p.type === 'k' && p.color === chess.turn())
          styles[p.square] = {
            ...styles[p.square],
            background: 'radial-gradient(circle, rgba(229,57,53,0.85) 0%, rgba(229,57,53,0.35) 55%, transparent 75%)',
          }
  }
  if (selected) {
    styles[selected] = { ...styles[selected], background: 'rgba(66, 165, 245, 0.55)' }
    for (const m of legalFrom(selected)) {
      const uci = m.from + m.to + (m.promotion ? 'q' : '')
      const color = targetColor?.(uci)
      const occupied = !!chess.get(m.to as Square)
      if (color) {
        styles[m.to] = {
          ...styles[m.to],
          boxShadow: `inset 0 0 0 4px ${color}`,
          background: `radial-gradient(circle, ${color} 22%, transparent 24%)`,
        }
      } else {
        styles[m.to] = {
          ...styles[m.to],
          background: occupied
            ? 'radial-gradient(circle, transparent 58%, rgba(0,0,0,0.25) 60%)'
            : 'radial-gradient(circle, rgba(0,0,0,0.22) 20%, transparent 22%)',
        }
      }
    }
  }
  Object.assign(styles, squareStyles)

  return (
    <Chessboard
      options={{
        position: fen,
        boardOrientation: orientation,
        allowDragging: interactive,
        arrows,
        squareStyles: styles,
        animationDurationInMs: 200,
        darkSquareStyle: { backgroundColor: '#b58863' },
        lightSquareStyle: { backgroundColor: '#f0d9b5' },
        boardStyle: { borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' },
        canDragPiece: ({ square }) => interactive && !!square && ownPiece(square),
        onPieceDrag: ({ square }) => {
          if (interactive && square && ownPiece(square)) setSelected(square)
        },
        onPieceDrop: ({ sourceSquare, targetSquare }) => {
          setSelected(null)
          if (!interactive || !targetSquare) return false
          return tryMove(sourceSquare, targetSquare)
        },
        onSquareClick: ({ square }) => {
          if (!interactive) return
          if (selected && selected !== square && tryMove(selected, square)) {
            setSelected(null)
            return
          }
          setSelected(ownPiece(square) && selected !== square ? square : null)
        },
      }}
    />
  )
}
