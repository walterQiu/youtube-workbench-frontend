import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState, type CSSProperties } from 'react'
import {
  ArrowUpDown,
  GitCompareArrows,
  GripVertical,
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

type SortableVideoRowProps = {
  item: SnapshotItem
  index: number
}

function getDisplayTitle(item: SnapshotItem) {
  return item.video.title || item.captured_title || 'Unavailable video'
}

function getDisplayChannel(item: SnapshotItem) {
  return item.video.channel_title || item.captured_channel_title || 'Unknown channel'
}

function getDisplayThumbnail(item: SnapshotItem) {
  return item.video.thumbnail_url || item.captured_thumbnail_url
}

function hasOrderChanged(originalItems: SnapshotItem[], orderedItems: SnapshotItem[]) {
  return originalItems.some((item, index) => item.id !== orderedItems[index]?.id)
}

function SortableVideoRow({ item, index }: SortableVideoRowProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id })
  const thumbnailUrl = getDisplayThumbnail(item)
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <article
      className={isDragging ? 'video-row dragging' : 'video-row'}
      ref={setNodeRef}
      style={style}
    >
      <button
        aria-label={`Drag ${getDisplayTitle(item)}`}
        className="drag-handle"
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden="true" size={18} strokeWidth={2} />
      </button>

      <div className="video-position">#{index + 1}</div>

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
}

function App() {
  const originalItems = mockSnapshotItems
  const [orderedItems, setOrderedItems] = useState<SnapshotItem[]>(() => [
    ...originalItems,
  ])
  const [selectedItemId, setSelectedItemId] = useState(originalItems[0].id)
  const [targetPosition, setTargetPosition] = useState('1')
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const hasUnsavedChanges = hasOrderChanged(originalItems, orderedItems)

  const overviewItems = [
    { label: 'Original snapshot', value: mockSnapshot.name },
    { label: 'Unsaved changes', value: hasUnsavedChanges ? 'Yes' : 'No' },
    { label: 'Current order', value: `${orderedItems.length} videos` },
  ]

  function moveSelectedItem() {
    const targetIndex = Number(targetPosition) - 1

    if (Number.isNaN(targetIndex)) {
      return
    }

    setOrderedItems((currentItems) => {
      const currentIndex = currentItems.findIndex(
        (item) => item.id === selectedItemId,
      )
      const clampedIndex = Math.max(
        0,
        Math.min(targetIndex, currentItems.length - 1),
      )

      if (currentIndex === -1 || currentIndex === clampedIndex) {
        return currentItems
      }

      return arrayMove(currentItems, currentIndex, clampedIndex)
    })
  }

  function resetOrder() {
    setOrderedItems([...originalItems])
    setSelectedItemId(originalItems[0].id)
    setTargetPosition('1')
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    setOrderedItems((currentItems) => {
      const oldIndex = currentItems.findIndex((item) => item.id === active.id)
      const newIndex = currentItems.findIndex((item) => item.id === over.id)

      if (oldIndex === -1 || newIndex === -1) {
        return currentItems
      }

      return arrayMove(currentItems, oldIndex, newIndex)
    })
  }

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

        <section className="order-controls" aria-label="Order editing controls">
          <label>
            Video
            <select
              value={selectedItemId}
              onChange={(event) => setSelectedItemId(Number(event.target.value))}
            >
              {orderedItems.map((item, index) => (
                <option key={item.id} value={item.id}>
                  #{index + 1} {getDisplayTitle(item)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Move to position
            <input
              min="1"
              max={orderedItems.length}
              type="number"
              value={targetPosition}
              onChange={(event) => setTargetPosition(event.target.value)}
            />
          </label>

          <button className="primary-action" type="button" onClick={moveSelectedItem}>
            Move
          </button>
          <button
            className="secondary-action"
            disabled={!hasUnsavedChanges}
            type="button"
            onClick={resetOrder}
          >
            Reset
          </button>
        </section>

        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <SortableContext
            items={orderedItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <section className="video-list" aria-label="Liked videos">
              {orderedItems.map((item, index) => (
                <SortableVideoRow index={index} item={item} key={item.id} />
              ))}
            </section>
          </SortableContext>
        </DndContext>
      </section>
    </main>
  )
}

export default App
