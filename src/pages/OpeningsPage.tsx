import { OPENINGS, getOpening, type Opening } from '../data/openings'
import { PROGRESS_KEY, useStored, type OpeningProgress } from '../lib/storage'
import { navigate } from '../lib/router'
import { OpeningTrainer } from './OpeningTrainer'

function OpeningCard({ o, progress, active }: { o: Opening; progress: OpeningProgress; active: boolean }) {
  const done = o.lines.filter((l) => progress[o.id]?.[l.id]).length
  const complete = done === o.lines.length
  return (
    <button className={`opening-card ${active ? 'active' : ''}`} onClick={() => navigate(`/openings/${o.id}`)}>
      <div className="row between">
        <b>{o.name}</b>
        {complete && <span className="badge ok">Completed</span>}
      </div>
      <div className="muted small">{o.eco}</div>
      <div className="progress">
        <div style={{ width: `${(done / o.lines.length) * 100}%` }} />
      </div>
      <div className="muted small">
        {done}/{o.lines.length} lines
      </div>
    </button>
  )
}

export function OpeningsPage({ id }: { id?: string }) {
  const [progress] = useStored<OpeningProgress>(PROGRESS_KEY, {})
  const opening = id ? getOpening(id) : undefined

  const group = (color: 'w' | 'b', title: string) => (
    <div>
      <h4 className="group-title">{title}</h4>
      {OPENINGS.filter((o) => o.color === color).map((o) => (
        <OpeningCard key={o.id} o={o} progress={progress} active={o.id === id} />
      ))}
    </div>
  )

  return (
    <div className="openings-layout">
      <aside className="opening-list">
        {group('w', 'Play as White')}
        {group('b', 'Play as Black')}
      </aside>
      <section className="opening-main">
        {opening ? (
          <OpeningTrainer opening={opening} />
        ) : (
          <div className="panel intro">
            <h2>Learn openings step by step</h2>
            <p>
              Pick an opening on the left. You play your side on the board, the computer answers with book moves and
              branches into different variations.
            </p>
            <ul>
              <li>
                <span className="dot green" /> Green arrow – the move to play, with an explanation of the idea.
              </li>
              <li>
                <span className="dot blue" /> Blue arrows – other book moves that are also fine.
              </li>
              <li>Turn off <b>Show hints</b> to test yourself; wrong moves are taken back and counted.</li>
              <li>Every finished line is saved in your browser – complete all lines to complete the opening.</li>
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
