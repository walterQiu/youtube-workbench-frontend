import type { Snapshot } from '../../types/snapshot'

type SnapshotSelectionStepProps = {
  snapshots: Snapshot[] | undefined
  selectedSnapshotId: number | null
  isLoadingSnapshots: boolean
  hasSnapshotsError: boolean
  isLoadingSelectedSnapshotItems: boolean
  hasSelectedSnapshotItemsError: boolean
  canEnterEdit: boolean
  onSelectSnapshot: (snapshotId: number) => void
  onGoToEdit: () => void
}

export function SnapshotSelectionStep({
  snapshots,
  selectedSnapshotId,
  isLoadingSnapshots,
  hasSnapshotsError,
  isLoadingSelectedSnapshotItems,
  hasSelectedSnapshotItemsError,
  canEnterEdit,
  onSelectSnapshot,
  onGoToEdit,
}: SnapshotSelectionStepProps) {
  return (
    <section className="snapshot-panel" aria-labelledby="snapshot-panel-title">
      <div className="snapshot-panel-header">
        <div>
          <p className="section-label">Step 1</p>
          <h3 id="snapshot-panel-title">Select snapshot</h3>
        </div>
        <span className="snapshot-count">
          {snapshots ? `${snapshots.length} found` : 'Pending'}
        </span>
      </div>

      {isLoadingSnapshots ? (
        <p className="snapshot-message">Loading snapshots from backend.</p>
      ) : null}

      {hasSnapshotsError ? (
        <p className="snapshot-message error">
          Could not load snapshots from backend.
        </p>
      ) : null}

      {snapshots?.length === 0 ? (
        <p className="snapshot-message">No backend snapshots found.</p>
      ) : null}

      {snapshots && snapshots.length > 0 ? (
        <div className="snapshot-list">
          {snapshots.map((snapshot) => (
            <button
              className={
                snapshot.id === selectedSnapshotId
                  ? 'snapshot-row selected'
                  : 'snapshot-row'
              }
              key={snapshot.id}
              onClick={() => onSelectSnapshot(snapshot.id)}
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

      {selectedSnapshotId !== null && isLoadingSelectedSnapshotItems ? (
        <p className="snapshot-message">Loading selected snapshot items.</p>
      ) : null}

      {selectedSnapshotId !== null && hasSelectedSnapshotItemsError ? (
        <p className="snapshot-message error">
          Could not load selected snapshot items.
        </p>
      ) : null}

      <div className="workflow-actions">
        <button
          className="primary-action"
          disabled={!canEnterEdit}
          onClick={onGoToEdit}
          type="button"
        >
          Next: Edit Order
        </button>
      </div>
    </section>
  )
}
