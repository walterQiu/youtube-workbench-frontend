import { useQuery } from '@tanstack/react-query'
import {
  ArrowUpDown,
  GitCompareArrows,
  ListVideo,
  RefreshCw,
  Settings,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { getHealth } from './api/snapshots'
import { VideoListOrderWorkflow } from './features/video-list-order/Workflow'
import './App.css'

const navigationItems = [
  { label: 'Videos', Icon: ListVideo },
  { label: 'Edit Order', Icon: ArrowUpDown },
  { label: 'Compare', Icon: GitCompareArrows },
  { label: 'Sync', Icon: RefreshCw },
  { label: 'Settings', Icon: Settings },
]

function App() {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    retry: 1,
  })
  const connectionLabel = healthQuery.isLoading
    ? 'Checking backend'
    : healthQuery.isError
      ? 'Backend unreachable'
      : 'Backend connected'
  const ConnectionIcon = healthQuery.isSuccess ? Wifi : WifiOff

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <p className="eyebrow">YouTube Workbench</p>
          <h1>Video List Organizer</h1>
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
            <h2 id="workspace-title">Video list order</h2>
          </div>
          <div
            className={
              healthQuery.isSuccess
                ? 'connection-status connected'
                : 'connection-status'
            }
          >
            <ConnectionIcon aria-hidden="true" size={16} strokeWidth={2} />
            <span>{connectionLabel}</span>
          </div>
        </header>

        <VideoListOrderWorkflow />
      </section>
    </main>
  )
}

export default App
