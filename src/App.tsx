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
import { useQuery } from '@tanstack/react-query'
import { useState, type CSSProperties } from 'react'
import {
  ArrowUpDown,
  GitCompareArrows,
  GripVertical,
  ListVideo,
  RefreshCw,
  Settings,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { getHealth, listSnapshotItems, listSnapshots } from './api/snapshots'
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

type ComparisonRow = {
  item: SnapshotItem
  originalPosition: number
  targetPosition: number
  changed: boolean
}

type OrderSourceKey = number | 'mock'

type OrderState = {
  sourceKey: OrderSourceKey
  items: SnapshotItem[]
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

function hasOrderChanged(
  baseOrderItems: SnapshotItem[],
  currentOrderItems: SnapshotItem[],
) {
  return baseOrderItems.some(
    (item, index) => item.id !== currentOrderItems[index]?.id,
  )
}

function getComparisonRows(
  originalItems: SnapshotItem[],
  targetOrderItems: SnapshotItem[],
): ComparisonRow[] {
  return targetOrderItems.map((item, index) => {
    const originalIndex = originalItems.findIndex(
      (originalItem) => originalItem.id === item.id,
    )

    return {
      item,
      originalPosition: originalIndex + 1,
      targetPosition: index + 1,
      changed: originalIndex !== index,
    }
  })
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
  const [currentOrderState, setCurrentOrderState] = useState<OrderState>(() => ({
    sourceKey: 'mock',
    items: [...mockSnapshotItems],
  }))
  const [targetOrderState, setTargetOrderState] = useState<OrderState | null>(
    null,
  )
  const [selectedItemId, setSelectedItemId] = useState(mockSnapshotItems[0].id)
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<number | null>(
    null,
  )
  const [targetPosition, setTargetPosition] = useState('1')
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    retry: 1,
  })
  const snapshotsQuery = useQuery({
    queryKey: ['snapshots'],
    queryFn: listSnapshots,
    retry: 1,
  })
  const effectiveSelectedSnapshotId =
    selectedSnapshotId ?? snapshotsQuery.data?.[0]?.id ?? null
  const snapshotItemsQuery = useQuery({
    queryKey: ['snapshotItems', effectiveSelectedSnapshotId],
    queryFn: () => listSnapshotItems(effectiveSelectedSnapshotId as number),
    enabled: effectiveSelectedSnapshotId !== null,
    retry: 1,
  })
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const selectedSnapshot = snapshotsQuery.data?.find(
    (snapshot) => snapshot.id === effectiveSelectedSnapshotId,
  )
  const backendSnapshotItems = snapshotItemsQuery.isSuccess
    ? snapshotItemsQuery.data
    : null
  const sourceKey: OrderSourceKey =
    backendSnapshotItems && effectiveSelectedSnapshotId !== null
      ? effectiveSelectedSnapshotId
      : 'mock'
  const originalItems = backendSnapshotItems ?? mockSnapshotItems
  const currentOrderItems =
    currentOrderState.sourceKey === sourceKey
      ? currentOrderState.items
      : originalItems
  const targetOrder =
    targetOrderState?.sourceKey === sourceKey ? targetOrderState.items : null
  const activeSelectedItemId = currentOrderItems.some(
    (item) => item.id === selectedItemId,
  )
    ? selectedItemId
    : currentOrderItems[0]?.id ?? 0
  const originalSnapshotName = selectedSnapshot
    ? selectedSnapshot.name || `Snapshot #${selectedSnapshot.id}`
    : mockSnapshot.name
  const savedOrder = targetOrder ?? originalItems
  const hasUnsavedChanges = hasOrderChanged(savedOrder, currentOrderItems)
  const targetDiffersFromOriginal = targetOrder
    ? hasOrderChanged(originalItems, targetOrder)
    : false
  const comparisonRows = targetOrder
    ? getComparisonRows(originalItems, targetOrder)
    : []
  const connectionLabel = healthQuery.isLoading
    ? 'Checking backend'
    : healthQuery.isError
      ? 'Backend unreachable'
      : 'Backend connected'
  const ConnectionIcon = healthQuery.isSuccess ? Wifi : WifiOff

  const overviewItems = [
    { label: 'Original snapshot', value: originalSnapshotName },
    {
      label: 'Target order',
      value: targetOrder ? `${targetOrder.length} videos saved` : 'Not saved',
    },
    {
      label: 'Target differs',
      value: targetOrder ? (targetDiffersFromOriginal ? 'Yes' : 'No') : 'Not saved',
    },
  ]

  function moveSelectedItem() {
    const targetIndex = Number(targetPosition) - 1

    if (Number.isNaN(targetIndex)) {
      return
    }

    const currentIndex = currentOrderItems.findIndex(
      (item) => item.id === activeSelectedItemId,
    )
    const clampedIndex = Math.max(
      0,
      Math.min(targetIndex, currentOrderItems.length - 1),
    )

    if (currentIndex === -1 || currentIndex === clampedIndex) {
      return
    }

    setCurrentOrderState({
      sourceKey,
      items: arrayMove(currentOrderItems, currentIndex, clampedIndex),
    })
  }

  function discardChanges() {
    setCurrentOrderState({ sourceKey, items: [...savedOrder] })
    setSelectedItemId(savedOrder[0]?.id ?? 0)
    setTargetPosition('1')
  }

  function saveTargetOrder() {
    setTargetOrderState({ sourceKey, items: [...currentOrderItems] })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    const oldIndex = currentOrderItems.findIndex((item) => item.id === active.id)
    const newIndex = currentOrderItems.findIndex((item) => item.id === over.id)

    if (oldIndex === -1 || newIndex === -1) {
      return
    }

    setCurrentOrderState({
      sourceKey,
      items: arrayMove(currentOrderItems, oldIndex, newIndex),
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

        <section className="overview-grid" aria-label="Workspace summary">
          {overviewItems.map((item) => (
            <div className="overview-item" key={item.label}>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
            </div>
          ))}
        </section>

        <section className="snapshot-panel" aria-labelledby="snapshot-panel-title">
          <div className="snapshot-panel-header">
            <div>
              <p className="section-label">Backend snapshots</p>
              <h3 id="snapshot-panel-title">Saved snapshots</h3>
            </div>
            <span className="snapshot-count">
              {snapshotsQuery.data ? `${snapshotsQuery.data.length} found` : 'Pending'}
            </span>
          </div>

          {snapshotsQuery.isLoading ? (
            <p className="snapshot-message">Loading snapshots from backend.</p>
          ) : null}

          {snapshotsQuery.isError ? (
            <p className="snapshot-message error">
              Could not load snapshots. The mock list below is still available.
            </p>
          ) : null}

          {snapshotsQuery.isSuccess && snapshotsQuery.data.length === 0 ? (
            <p className="snapshot-message">No backend snapshots found.</p>
          ) : null}

          {snapshotsQuery.isSuccess && snapshotsQuery.data.length > 0 ? (
            <div className="snapshot-list">
              {snapshotsQuery.data.map((snapshot) => (
                <button
                  className={
                    snapshot.id === effectiveSelectedSnapshotId
                      ? 'snapshot-row selected'
                      : 'snapshot-row'
                  }
                  key={snapshot.id}
                  onClick={() => setSelectedSnapshotId(snapshot.id)}
                  type="button"
                >
                  <div>
                    <h4>{snapshot.name || `Snapshot #${snapshot.id}`}</h4>
                    <p>
                      {snapshot.kind} · {snapshot.item_count} videos
                    </p>
                  </div>
                  <span>
                    {snapshot.id === effectiveSelectedSnapshotId
                      ? 'Selected'
                      : `#${snapshot.id}`}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {effectiveSelectedSnapshotId !== null && snapshotItemsQuery.isLoading ? (
            <p className="snapshot-message">Loading selected snapshot items.</p>
          ) : null}

          {effectiveSelectedSnapshotId !== null && snapshotItemsQuery.isError ? (
            <p className="snapshot-message error">
              Could not load selected snapshot items. The mock list below is
              still available.
            </p>
          ) : null}
        </section>

        <section className="order-controls" aria-label="Order editing controls">
          <label>
            Video
            <select
              disabled={currentOrderItems.length === 0}
              value={activeSelectedItemId}
              onChange={(event) => setSelectedItemId(Number(event.target.value))}
            >
              {currentOrderItems.map((item, index) => (
                <option key={item.id} value={item.id}>
                  #{index + 1} {getDisplayTitle(item)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Move to position
            <input
              disabled={currentOrderItems.length === 0}
              min="1"
              max={currentOrderItems.length}
              type="number"
              value={targetPosition}
              onChange={(event) => setTargetPosition(event.target.value)}
            />
          </label>

          <button
            className="primary-action"
            disabled={currentOrderItems.length === 0}
            type="button"
            onClick={moveSelectedItem}
          >
            Move
          </button>
          <button
            className="primary-action"
            disabled={!hasUnsavedChanges}
            type="button"
            onClick={saveTargetOrder}
          >
            Save Target
          </button>
          <button
            className="secondary-action"
            disabled={!hasUnsavedChanges}
            type="button"
            onClick={discardChanges}
          >
            Discard Changes
          </button>
        </section>

        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <SortableContext
            items={currentOrderItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <section className="video-list" aria-label="Liked videos">
              {currentOrderItems.map((item, index) => (
                <SortableVideoRow index={index} item={item} key={item.id} />
              ))}
            </section>
          </SortableContext>
        </DndContext>

        <section className="comparison-panel" aria-labelledby="comparison-title">
          <div className="comparison-header">
            <div>
              <p className="section-label">Compare</p>
              <h3 id="comparison-title">Original vs target order</h3>
            </div>
            <div className="comparison-summary">
              {targetOrder
                ? `${comparisonRows.filter((row) => row.changed).length} changed`
                : 'No target saved'}
            </div>
          </div>

          {targetOrder ? (
            <>
              <div className="comparison-list">
                {comparisonRows.map((row) => (
                  <article
                    className={
                      row.changed ? 'comparison-row changed' : 'comparison-row'
                    }
                    key={row.item.id}
                  >
                    <div className="comparison-position">
                      <span>Original</span>
                      <strong>#{row.originalPosition}</strong>
                    </div>
                    <div className="comparison-position">
                      <span>Target</span>
                      <strong>#{row.targetPosition}</strong>
                    </div>
                    <div className="comparison-main">
                      <h4>{getDisplayTitle(row.item)}</h4>
                      <p>{getDisplayChannel(row.item)}</p>
                    </div>
                    <span className={row.changed ? 'change-badge' : 'same-badge'}>
                      {row.changed ? 'Changed' : 'Same'}
                    </span>
                  </article>
                ))}
              </div>

              <div className="plan-placeholder">
                Affected range and operation estimate will be shown here after
                the backend comparison API is available.
              </div>
            </>
          ) : (
            <div className="comparison-empty">
              Save a target order to compare it with the original snapshot.
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
