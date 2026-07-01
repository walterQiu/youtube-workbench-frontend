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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { listSnapshotItems, listSnapshots } from '../../api/snapshots'
import { mockSnapshot, mockSnapshotItems } from '../../mocks/snapshotItems'
import { SortableVideoRow } from './SortableVideoRow'
import {
  getComparisonRows,
  getDisplayChannel,
  getDisplayTitle,
  hasOrderChanged,
  type OrderSourceKey,
  type OrderState,
} from './utils'
import './styles.css'

export function VideoListOrderWorkflow() {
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
    <>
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
            Could not load selected snapshot items. The mock list below is still
            available.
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
          <section className="video-list" aria-label="Videos in selected list">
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
              Affected range and operation estimate will be shown here after the
              backend comparison API is available.
            </div>
          </>
        ) : (
          <div className="comparison-empty">
            Save a target order to compare it with the original snapshot.
          </div>
        )}
      </section>
    </>
  )
}
