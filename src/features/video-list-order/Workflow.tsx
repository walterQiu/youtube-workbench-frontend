import type { DragEndEvent } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { listSnapshotItems, listSnapshots } from '../../api/snapshots'
import { OrderEditingStep } from './OrderEditingStep'
import { ReviewChangesStep } from './ReviewChangesStep'
import { SnapshotSelectionStep } from './SnapshotSelectionStep'
import {
  getComparisonRows,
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
        <SnapshotSelectionStep
          canEnterEdit={canEnterEdit}
          hasSelectedSnapshotItemsError={snapshotItemsQuery.isError}
          hasSnapshotsError={snapshotsQuery.isError}
          isLoadingSelectedSnapshotItems={snapshotItemsQuery.isLoading}
          isLoadingSnapshots={snapshotsQuery.isLoading}
          onGoToEdit={() => goToStep('edit-order')}
          onSelectSnapshot={setSelectedSnapshotId}
          selectedSnapshotId={selectedSnapshotId}
          snapshots={snapshotsQuery.data}
        />
      ) : null}

      {currentStep === 'edit-order' ? (
        <OrderEditingStep
          activeSelectedItemId={activeSelectedItemId}
          canEnterReview={canEnterReview}
          currentOrderItems={currentOrderItems}
          hasSnapshotItemsError={snapshotItemsQuery.isError}
          hasUnsavedChanges={hasUnsavedChanges}
          isLoadingSnapshotItems={snapshotItemsQuery.isLoading}
          onBackToSnapshotSelection={() => goToStep('select-snapshot')}
          onChangeTargetPosition={setTargetPosition}
          onDiscardChanges={discardChanges}
          onDragEnd={handleDragEnd}
          onGoToReview={() => goToStep('review-changes')}
          onMoveSelectedItem={moveSelectedItem}
          onSaveTargetOrder={saveTargetOrder}
          onSelectItem={setSelectedItemId}
          targetPosition={targetPosition}
        />
      ) : null}

      {currentStep === 'review-changes' && targetOrder ? (
        <ReviewChangesStep
          comparisonRows={comparisonRows}
          hasUnsavedChanges={hasUnsavedChanges}
          onBackToEdit={() => goToStep('edit-order')}
        />
      ) : null}
    </>
  )
}
