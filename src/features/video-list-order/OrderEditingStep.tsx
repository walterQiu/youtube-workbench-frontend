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
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { SnapshotItem } from '../../types/snapshot'
import { SortableVideoRow } from './SortableVideoRow'
import { getDisplayTitle } from './utils'

type OrderEditingStepProps = {
  currentOrderItems: SnapshotItem[]
  activeSelectedItemId: number
  targetPosition: string
  hasUnsavedChanges: boolean
  isLoadingSnapshotItems: boolean
  hasSnapshotItemsError: boolean
  canEnterReview: boolean
  onSelectItem: (itemId: number) => void
  onChangeTargetPosition: (position: string) => void
  onMoveSelectedItem: () => void
  onSaveTargetOrder: () => void
  onDiscardChanges: () => void
  onDragEnd: (event: DragEndEvent) => void
  onBackToSnapshotSelection: () => void
  onGoToReview: () => void
}

export function OrderEditingStep({
  currentOrderItems,
  activeSelectedItemId,
  targetPosition,
  hasUnsavedChanges,
  isLoadingSnapshotItems,
  hasSnapshotItemsError,
  canEnterReview,
  onSelectItem,
  onChangeTargetPosition,
  onMoveSelectedItem,
  onSaveTargetOrder,
  onDiscardChanges,
  onDragEnd,
  onBackToSnapshotSelection,
  onGoToReview,
}: OrderEditingStepProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  return (
    <>
      <div className="workflow-alert">
        {hasUnsavedChanges
          ? 'Unsaved changes are kept in this browser session until you save or discard them.'
          : 'No unsaved changes in the current order.'}
      </div>

      {isLoadingSnapshotItems ? (
        <div className="workflow-alert">Loading selected snapshot items.</div>
      ) : null}

      {hasSnapshotItemsError ? (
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
            onChange={(event) => onSelectItem(Number(event.target.value))}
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
            onChange={(event) => onChangeTargetPosition(event.target.value)}
          />
        </label>

        <button
          className="primary-action"
          disabled={currentOrderItems.length === 0}
          type="button"
          onClick={onMoveSelectedItem}
        >
          Move
        </button>
        <button
          className="primary-action"
          disabled={!hasUnsavedChanges}
          type="button"
          onClick={onSaveTargetOrder}
        >
          Save Target Draft
        </button>
        <button
          className="secondary-action"
          disabled={!hasUnsavedChanges}
          type="button"
          onClick={onDiscardChanges}
        >
          Discard Changes
        </button>
      </section>

      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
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
          onClick={onBackToSnapshotSelection}
          type="button"
        >
          Back
        </button>
        <button
          className="primary-action"
          disabled={!canEnterReview}
          onClick={onGoToReview}
          type="button"
        >
          Next: Review Changes
        </button>
      </div>
    </>
  )
}
