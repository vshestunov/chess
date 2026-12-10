import { OPENINGS } from '../data/openings'
import { CLASS_COLOR, type MoveClass } from '../lib/coach'
import { navigate } from '../lib/router'
import { GAMES_KEY, PROGRESS_KEY, useStored, type GameRecord, type OpeningProgress } from '../lib/storage'

export function ProgressPage() {
  const [progress, setProgress] = useStored<OpeningProgress>(PROGRESS_KEY, {})
  const [games, setGames] = useStored<GameRecord[]>(GAMES_KEY, [])

  const totalLines = OPENINGS.reduce((n, o) => n + o.lines.length, 0)
  const doneLines = OPENINGS.reduce((n, o) => n + o.lines.filter((l) => progress[o.id]?.[l.id]).length, 0)
  const doneOpenings = OPENINGS.filter((o) => o.lines.every((l) => progress[o.id]?.[l.id])).length

  const exportData = () => {
    const data: Record<string, string | null> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!
      if (k.startsWith('chess-learn:')) data[k] = localStorage.getItem(k)
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `chess-learn-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  const importData = (file: File) => {
    file.text().then((t) => {
      const data = JSON.parse(t) as Record<string, string>
      for (const [k, v] of Object.entries(data)) if (k.startsWith('chess-learn:')) localStorage.setItem(k, v)
      location.reload()
    })
  }

  return (
    <div className="progress-page">
      <div className="stats">
        <div className="stat">
          <b>
            {doneOpenings}/{OPENINGS.length}
          </b>
          <span>openings completed</span>
        </div>
        <div className="stat">
          <b>
            {doneLines}/{totalLines}
          </b>
          <span>lines learned</span>
        </div>
        <div className="stat">
          <b>{games.length}</b>
          <span>coached games</span>
        </div>
      </div>

      <div className="panel">
        <h3>Openings</h3>
        <table>
          <thead>
            <tr>
              <th>Opening</th>
              <th>Line</th>
              <th>Completed</th>
              <th>Best run</th>
              <th>Last</th>
            </tr>
          </thead>
          <tbody>
            {OPENINGS.flatMap((o) =>
              o.lines.map((l, i) => {
                const r = progress[o.id]?.[l.id]
                return (
                  <tr key={o.id + l.id} className={r ? '' : 'dim'}>
                    <td>
                      {i === 0 && (
                        <a href={`#/openings/${o.id}`} onClick={() => navigate(`/openings/${o.id}`)}>
                          {o.name}
                        </a>
                      )}
                    </td>
                    <td>{l.name}</td>
                    <td>{r ? `✓ ×${r.completions}` : '—'}</td>
                    <td>{r ? (r.bestMistakes === 0 ? 'flawless' : `${r.bestMistakes} wrong`) : ''}</td>
                    <td>{r ? new Date(r.lastCompleted).toLocaleDateString() : ''}</td>
                  </tr>
                )
              }),
            )}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h3>Coached games</h3>
        {games.length === 0 ? (
          <p className="muted">No finished games yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Side</th>
                <th>Level</th>
                <th>Result</th>
                <th>Moves</th>
                <th>Errors</th>
                <th>Takebacks</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {games.map((g, i) => (
                <tr key={i}>
                  <td>{new Date(g.date).toLocaleString()}</td>
                  <td>{g.color === 'w' ? 'White' : 'Black'}</td>
                  <td>{g.level}</td>
                  <td>{g.result}</td>
                  <td>{g.moves}</td>
                  <td>
                    {(['inaccuracy', 'mistake', 'blunder'] as MoveClass[]).map((c) => (
                      <span key={c} style={{ color: CLASS_COLOR[c], marginRight: 8 }} title={c}>
                        {g.counts[c] ?? 0}
                      </span>
                    ))}
                  </td>
                  <td>{g.takebacks}</td>
                  <td>
                    <button className="small" onClick={() => navigator.clipboard.writeText(g.pgn)}>
                      Copy PGN
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h3>Data</h3>
        <p className="muted">Everything is stored only in this browser (localStorage).</p>
        <div className="row gap wrap">
          <button onClick={exportData}>Export backup</button>
          <label className="button">
            Import backup
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])}
            />
          </label>
          <button
            className="danger"
            onClick={() => confirm('Reset all opening progress?') && setProgress({})}
          >
            Reset openings
          </button>
          <button className="danger" onClick={() => confirm('Delete all game history?') && setGames([])}>
            Clear games
          </button>
        </div>
      </div>
    </div>
  )
}
