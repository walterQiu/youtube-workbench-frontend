import {
  getDisplayChannel,
  getDisplayTitle,
  type ComparisonRow,
} from './utils'

type ReviewChangesStepProps = {
  comparisonRows: ComparisonRow[]
  hasUnsavedChanges: boolean
  onBackToEdit: () => void
}

export function ReviewChangesStep({
  comparisonRows,
  hasUnsavedChanges,
  onBackToEdit,
}: ReviewChangesStepProps) {
  const changedCount = comparisonRows.filter((row) => row.changed).length

  return (
    <section className="comparison-panel" aria-labelledby="comparison-title">
      <div className="comparison-header">
        <div>
          <p className="section-label">Step 3</p>
          <h3 id="comparison-title">Review changes</h3>
        </div>
        <div className="comparison-summary">{changedCount} changed</div>
      </div>

      {hasUnsavedChanges ? (
        <div className="workflow-alert">
          Review is showing the last saved target draft. Unsaved edit changes are
          not included yet.
        </div>
      ) : null}

      <div className="comparison-list">
        {comparisonRows.map((row) => (
          <article
            className={row.changed ? 'comparison-row changed' : 'comparison-row'}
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

      <div className="workflow-actions">
        <button
          className="secondary-action"
          onClick={onBackToEdit}
          type="button"
        >
          Back to Edit
        </button>
      </div>
    </section>
  )
}
