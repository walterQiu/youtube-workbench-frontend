# Development Notes

## Next Frontend Refactor: Liked Videos Workflow

The current Liked Videos screen has grown too many responsibilities in one component:

- backend snapshot selection
- backend snapshot item loading
- current order state
- target order state
- drag-and-drop sorting
- move-to-position controls
- save target order action
- discard changes action
- original-vs-target comparison
- backend connection status

The next frontend change should refactor this into a workflow-based multi-step UI.

This is a UI and code-organization refactor first. Do not redesign the whole app and do not change backend APIs unless the existing API contract blocks the workflow.

## Target Workflow

### Step 1: Select Snapshot

Goal: choose which saved backend snapshot the user wants to reorganize.

This step should:

- render backend snapshots from `GET /api/snapshots/`
- show loading, error, empty, and success states
- allow the user to select one snapshot
- allow moving to the edit step after a snapshot is selected

This step should not:

- show the full order editor
- show drag-and-drop controls
- show move-to-position controls
- show the full original-vs-target comparison table

### Step 2: Edit Order

Goal: let the user create or update a frontend target order for the selected snapshot.

This step should:

- render the selected snapshot items from `GET /api/snapshots/{snapshot_id}/items/`
- preserve the current drag-and-drop ordering behavior
- preserve the current move-to-position behavior
- preserve the current frontend-only save target order behavior
- preserve discard changes behavior
- clearly show whether there are unsaved changes

This step should not:

- show the full original-vs-target comparison table

Important current limitation:

- `Save Target` is still frontend-only state.
- It does not persist to the backend yet.
- UI copy should not imply backend persistence.

### Step 3: Review Changes

Goal: review the saved frontend target order against the original snapshot order.

This step should:

- show original position and target position
- mark changed rows clearly
- mark unchanged rows clearly
- keep affected range and operation estimate as placeholders until the backend API exists

This step should not:

- include the full sorting editor
- include drag-and-drop controls
- include move-to-position controls

If no target order has been saved yet, this step should show an empty/blocked state such as:

```text
Save a target order before reviewing changes.
```

## Step Navigation Rules

The user should be able to move forward and backward between steps.

Initial guard rules:

- The user cannot enter `Edit Order` until a snapshot is selected.
- The user cannot enter `Review Changes` until a target order has been saved.
- If the user has unsaved changes in `Edit Order`, leaving the step should be handled explicitly.

For the first refactor pass, it is acceptable to keep the unsaved-change handling simple:

- block navigation and ask the user to save or discard first, or
- allow navigation but keep the current draft state for the selected snapshot

Pick the simpler implementation first, but make the behavior explicit in the UI.

## Suggested Component Structure

Start with a small extraction from the existing `App.tsx`; do not rewrite from scratch.

Suggested first-pass structure:

```text
src/
  App.tsx
  features/
    liked-videos/
      LikedVideosWorkflow.tsx
      SnapshotSelectionStep.tsx
      OrderEditingStep.tsx
      ReviewChangesStep.tsx
      SortableVideoRow.tsx
```

Suggested responsibility split:

- `App.tsx`
  - app shell
  - global navigation placeholder
  - backend health status

- `LikedVideosWorkflow.tsx`
  - current workflow step
  - selected snapshot id
  - shared workflow state
  - snapshot and snapshot-item queries
  - step navigation guards

- `SnapshotSelectionStep.tsx`
  - snapshot list UI
  - snapshot loading/error/empty/success states
  - snapshot selection

- `OrderEditingStep.tsx`
  - current order list
  - drag-and-drop context
  - move-to-position controls
  - save target order
  - discard changes
  - unsaved-change status

- `ReviewChangesStep.tsx`
  - original-vs-target comparison
  - changed/same labels
  - backend plan placeholders

- `SortableVideoRow.tsx`
  - single draggable video row

## State Ownership

Keep shared state explicit and limited.

Likely workflow-level state:

- `currentStep`
- `selectedSnapshotId`
- `currentOrderState`
- `targetOrderState`
- selected item id for move-to-position, if the edit step needs it preserved

Keep step-local UI state inside the step component when possible.

Avoid letting target order from one snapshot apply to another snapshot.

The current `sourceKey` pattern exists to prevent state from one snapshot being reused for another snapshot. During the refactor, either keep that pattern or replace it with a clearer data structure, such as:

```ts
draftOrdersBySnapshotId
targetOrdersBySnapshotId
```

Do not remove this protection unless the replacement state model prevents cross-snapshot state mixing.

## API Constraints

Use the current read-only backend APIs:

- `GET /api/health/`
- `GET /api/snapshots/`
- `GET /api/snapshots/{snapshot_id}/`
- `GET /api/snapshots/{snapshot_id}/items/`

Do not invent API behavior.

The following features should wait for backend API contracts:

- persisting target order to backend
- backend original-vs-target comparison
- affected range calculation
- operation estimate
- unavailable/private video replacement flow
- sync start/pause/resume/progress/verification

## Remaining Product Notes

- Liked videos and custom playlists may have opposite order semantics. Confirm backend `position` semantics before adding frontend reversal logic.
- Unavailable/private videos should eventually support replacement by URL, including preview metadata before confirmation.
- Comparison UI can later be improved into a more focused diff-like view.
- Consider moving `getHealth` out of `src/api/snapshots.ts` later because it is not snapshot-specific.
- Remove or isolate mock data after backend-backed workflow behavior is stable.
