import { useRoute } from './lib/router'
import { OpeningsPage } from './pages/OpeningsPage'
import { PlayPage } from './pages/PlayPage'
import { ProgressPage } from './pages/ProgressPage'

const TABS = [
  { path: 'openings', label: 'Openings' },
  { path: 'play', label: 'Play with coach' },
  { path: 'progress', label: 'Progress' },
]

export default function App() {
  const [page = 'openings', arg] = useRoute()

  return (
    <div className="app">
      <header className="topbar">
        <a className="logo" href="#/openings">
          ♞ Chess Learn
        </a>
        <nav>
          {TABS.map((t) => (
            <a key={t.path} href={`#/${t.path}`} className={page === t.path ? 'active' : ''}>
              {t.label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {page === 'play' ? <PlayPage /> : page === 'progress' ? <ProgressPage /> : <OpeningsPage id={arg} />}
      </main>
    </div>
  )
}
