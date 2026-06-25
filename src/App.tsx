import {
  ArrowUpDown,
  GitCompareArrows,
  ListVideo,
  RefreshCw,
  Settings,
  WifiOff,
} from 'lucide-react'
import './App.css'

const navigationItems = [
  { label: 'Videos', Icon: ListVideo },
  { label: 'Edit Order', Icon: ArrowUpDown },
  { label: 'Compare', Icon: GitCompareArrows },
  { label: 'Sync', Icon: RefreshCw },
  { label: 'Settings', Icon: Settings },
]

const overviewItems = [
  { label: 'Original snapshot', value: 'Not loaded' },
  { label: 'Target order', value: 'Not saved' },
  { label: 'Sync state', value: 'Idle' },
]

function App() {
  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <p className="eyebrow">YouTube Workbench</p>
          <h1>Liked Videos Organizer</h1>
        </div>

        <nav className="navigation">
          {navigationItems.map(({ label, Icon }) => (
            <button
              className={label === 'Videos' ? 'nav-item active' : 'nav-item'}
              key={label}
              type="button"
            >
              <Icon aria-hidden="true" size={18} strokeWidth={2} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="workspace" aria-labelledby="workspace-title">
        <header className="workspace-header">
          <div>
            <p className="section-label">Videos</p>
            <h2 id="workspace-title">Liked videos list</h2>
          </div>
          <div className="connection-status">
            <WifiOff aria-hidden="true" size={16} strokeWidth={2} />
            <span>Backend not connected</span>
          </div>
        </header>

        <section className="overview-grid" aria-label="Workspace summary">
          {overviewItems.map((item) => (
            <div className="overview-item" key={item.label}>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
            </div>
          ))}
        </section>

        <section className="empty-state" aria-labelledby="empty-state-title">
          <ListVideo aria-hidden="true" size={32} strokeWidth={1.8} />
          <div>
            <h3 id="empty-state-title">No videos loaded</h3>
            <p>
              Video rows will appear here with position, thumbnail, title,
              channel, and availability.
            </p>
          </div>
        </section>
      </section>
    </main>
  )
}

export default App
