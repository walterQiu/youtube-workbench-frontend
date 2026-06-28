import {
  ArrowUpDown,
  GitCompareArrows,
  ListVideo,
  RefreshCw,
  Settings,
  WifiOff,
} from 'lucide-react'
import { mockSnapshot, mockSnapshotItems } from './mocks/snapshotItems'
import type { SnapshotItem } from './types/snapshot'
import './App.css'

const navigationItems = [
  { label: 'Videos', Icon: ListVideo },
  { label: 'Edit Order', Icon: ArrowUpDown },
  { label: 'Compare', Icon: GitCompareArrows },
  { label: 'Sync', Icon: RefreshCw },
  { label: 'Settings', Icon: Settings },
]

const overviewItems = [
  { label: 'Original snapshot', value: mockSnapshot.name },
  { label: 'Target order', value: 'Not saved' },
  { label: 'Videos loaded', value: String(mockSnapshot.item_count) },
]

function getDisplayTitle(item: SnapshotItem) {
  return item.video.title || item.captured_title || 'Unavailable video'
}

function getDisplayChannel(item: SnapshotItem) {
  return item.video.channel_title || item.captured_channel_title || 'Unknown channel'
}

function getDisplayThumbnail(item: SnapshotItem) {
  return item.video.thumbnail_url || item.captured_thumbnail_url
}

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

        <section className="video-list" aria-label="Liked videos">
          {mockSnapshotItems.map((item) => {
            const thumbnailUrl = getDisplayThumbnail(item)

            return (
              <article className="video-row" key={item.id}>
                <div className="video-position">#{item.position + 1}</div>

                <div className="thumbnail">
                  {thumbnailUrl ? (
                    <img alt="" src={thumbnailUrl} />
                  ) : (
                    <ListVideo aria-hidden="true" size={24} strokeWidth={1.8} />
                  )}
                </div>

                <div className="video-main">
                  <h3>{getDisplayTitle(item)}</h3>
                  <p>{getDisplayChannel(item)}</p>
                </div>

                <span className={`availability ${item.availability}`}>
                  {item.availability}
                </span>
              </article>
            )
          })}
        </section>
      </section>
    </main>
  )
}

export default App
