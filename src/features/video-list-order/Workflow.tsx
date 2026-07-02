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
import { SortableVideoRow } from './SortableVideoRow'
import {
  getComparisonRows,
  getDisplayChannel,
  getDisplayTitle,
  hasOrderChanged,
  type OrderState,
} from './utils'
import './styles.css'

type WorkflowStepId = 'select-snapshot' | 'edit-order' | 'review-changes'

const workflowSteps: Array<{ id: WorkflowStepId; label: string }> = [
  { id: 'select-snapshot', label: 'Select Snapshot' },
  { id: 'edit-order', label: 'Edit Order' },
  { id: 'review-changes', label: 'Review Changes' },
]

export function VideoListOrderWorkflow() {
  const [currentStep, setCurrentStep] =
    useState<WorkflowStepId>('select-snapshot')
  const [currentOrderState, setCurrentOrderState] =
    useState<OrderState | null>(null)
  const [targetOrderState, setTargetOrderState] = useState<OrderState | null>(
    null,
  )
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null)
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<number | null>(
    null,
  )
  const [targetPosition, setTargetPosition] = useState('1')
  const snapshotsQuery = useQuery({
    queryKey: ['snapshots'],
    queryFn: listSnapshots,
    retry: 1,
  })
  const snapshotItemsQuery = useQuery({
    queryKey: ['snapshotItems', selectedSnapshotId],
    queryFn: () => listSnapshotItems(selectedSnapshotId as number),
    enabled: selectedSnapshotId !== null,
    retry: 1,
  })
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const selectedSnapshot = snapshotsQuery.data?.find(
    (snapshot) => snapshot.id === selectedSnapshotId,
  )
  const backendSnapshotItems = snapshotItemsQuery.isSuccess
    ? snapshotItemsQuery.data
    : null
  const originalItems = backendSnapshotItems ?? []
  const currentOrderItems =
    currentOrderState?.snapshotId === selectedSnapshotId
      ? currentOrderState.items
      : originalItems
  const targetOrder =
    targetOrderState?.snapshotId === selectedSnapshotId
      ? targetOrderState.items
      : null
  const activeSelectedItemId = selectedItemId !== null && currentOrderItems.some(
    (item) => item.id === selectedItemId, // avoid illegal selectedItemId appear after switching between snapshots
  )
    ? selectedItemId
    : currentOrderItems[0]?.id ?? 0
  const originalSnapshotName = selectedSnapshot
    ? selectedSnapshot.name || `Snapshot #${selectedSnapshot.id}`
    : selectedSnapshotId === null
      ? 'No snapshot selected'
      : `Snapshot #${selectedSnapshotId}`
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
      label: 'Target draft',
      value: targetOrder ? `${targetOrder.length} videos saved locally` : 'Not saved',
    },
    {
      label: 'Target differs',
      value: targetOrder ? (targetDiffersFromOriginal ? 'Yes' : 'No') : 'Not saved',
    },
  ]
  const canEnterEdit = selectedSnapshotId !== null
  const canEnterReview = targetOrder !== null
  const currentStepIndex = workflowSteps.findIndex(
    (step) => step.id === currentStep,
  )

  function canEnterStep(stepId: WorkflowStepId) {
    if (stepId === 'edit-order') {
      return canEnterEdit
    }

    if (stepId === 'review-changes') {
      return canEnterReview
    }

    return true
  }

  function goToStep(stepId: WorkflowStepId) {
    if (!canEnterStep(stepId)) {
      return
    }

    setCurrentStep(stepId)
  }

  function moveSelectedItem() {
    if (selectedSnapshotId === null) {
      return
    }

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
      snapshotId: selectedSnapshotId,
      items: arrayMove(currentOrderItems, currentIndex, clampedIndex),
    })
  }

  function discardChanges() {
    if (selectedSnapshotId === null) {
      return
    }

    setCurrentOrderState({ snapshotId: selectedSnapshotId, items: [...savedOrder] })
    setSelectedItemId(savedOrder[0]?.id ?? null)
    setTargetPosition('1')
  }

  function saveTargetOrder() {
    if (selectedSnapshotId === null) {
      return
    }

    setTargetOrderState({
      snapshotId: selectedSnapshotId,
      items: [...currentOrderItems],
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    if (selectedSnapshotId === null) {
      return
    }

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
      snapshotId: selectedSnapshotId,
      items: arrayMove(currentOrderItems, oldIndex, newIndex),
    })
  }

  return (
    <>
      <nav className="workflow-stepper" aria-label="Order workflow steps">
        {workflowSteps.map((step, index) => {
          const isActive = step.id === currentStep
          const isDisabled = !canEnterStep(step.id)
          const isCompleted = index < currentStepIndex

          return (
            <button
              aria-current={isActive ? 'step' : undefined}
              className={[
                'workflow-step',
                isActive ? 'active' : '',
                isCompleted ? 'completed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={isDisabled}
              key={step.id}
              onClick={() => goToStep(step.id)}
              type="button"
            >
              <span>{index + 1}</span>
              {step.label}
            </button>
          )
        })}
      </nav>

      <section className="overview-grid" aria-label="Workspace summary">
        {overviewItems.map((item) => (
          <div className="overview-item" key={item.label}>
            <p>{item.label}</p>
            <strong>{item.value}</strong>
          </div>
        ))}
      </section>

      {currentStep === 'select-snapshot' ? (
        <section className="snapshot-panel" aria-labelledby="snapshot-panel-title">
          <div className="snapshot-panel-header">
            <div>
              <p className="section-label">Step 1</p>
              <h3 id="snapshot-panel-title">Select snapshot</h3>
            </div>
            <span className="snapshot-count">
              {snapshotsQuery.data
                ? `${snapshotsQuery.data.length} found`
                : 'Pending'}
            </span>
          </div>

          {snapshotsQuery.isLoading ? (
            <p className="snapshot-message">Loading snapshots from backend.</p>
          ) : null}

          {snapshotsQuery.isError ? (
            <p className="snapshot-message error">
              Could not load snapshots from backend.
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
                    snapshot.id === selectedSnapshotId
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
                    {snapshot.id === selectedSnapshotId
                      ? 'Selected'
                      : `#${snapshot.id}`}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {selectedSnapshotId !== null && snapshotItemsQuery.isLoading ? (
            <p className="snapshot-message">Loading selected snapshot items.</p>
          ) : null}

          {selectedSnapshotId !== null && snapshotItemsQuery.isError ? (
            <p className="snapshot-message error">
              Could not load selected snapshot items.
            </p>
          ) : null}

          <div className="workflow-actions">
            <button
              className="primary-action"
              disabled={!canEnterEdit}
              onClick={() => goToStep('edit-order')}
              type="button"
            >
              Next: Edit Order
            </button>
          </div>
        </section>
      ) : null}

      {currentStep === 'edit-order' ? (
        <>
          <div className="workflow-alert">
            {hasUnsavedChanges
              ? 'Unsaved changes are kept in this browser session until you save or discard them.'
              : 'No unsaved changes in the current order.'}
          </div>

          {snapshotItemsQuery.isLoading ? (
            <div className="workflow-alert">Loading selected snapshot items.</div>
          ) : null}

          {snapshotItemsQuery.isError ? (
            <div className="workflow-alert error">
              Could not load selected snapshot items.
            </div>
          ) : null}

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
              Save Target Draft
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

          <div className="workflow-actions">
            <button
              className="secondary-action"
              onClick={() => goToStep('select-snapshot')}
              type="button"
            >
              Back
            </button>
            <button
              className="primary-action"
              disabled={!canEnterReview}
              onClick={() => goToStep('review-changes')}
              type="button"
            >
              Next: Review Changes
            </button>
          </div>
        </>
      ) : null}

      {currentStep === 'review-changes' ? (
        <section className="comparison-panel" aria-labelledby="comparison-title">
          <div className="comparison-header">
            <div>
              <p className="section-label">Step 3</p>
              <h3 id="comparison-title">Review changes</h3>
            </div>
            <div className="comparison-summary">
              {targetOrder
                ? `${comparisonRows.filter((row) => row.changed).length} changed`
                : 'No target saved'}
            </div>
          </div>

          {hasUnsavedChanges ? (
            <div className="workflow-alert">
              Review is showing the last saved target draft. Unsaved edit changes
              are not included yet.
            </div>
          ) : null}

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
              Save a target order before reviewing changes.
            </div>
          )}

          <div className="workflow-actions">
            <button
              className="secondary-action"
              onClick={() => goToStep('edit-order')}
              type="button"
            >
              Back to Edit
            </button>
          </div>
        </section>
      ) : null}
    </>
  )
}
