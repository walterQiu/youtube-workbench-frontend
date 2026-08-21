# Development Plan

This plan is intentionally step-by-step because this is the first React frontend in this repository.

## Completed Foundation

The previous milestones are complete and are no longer listed in detail here:

- React + TypeScript + Vite project setup
- Main app shell and basic styling
- Initial mock video list
- Local order editing with move-to-position and drag-and-drop
- Local target draft and comparison UI
- Read-only backend integration for health, snapshots, and snapshot items
- Workflow refactor into `Select Snapshot`, `Edit Order`, and `Review Changes`
- Feature structure under `src/features/video-list-order/`

## Current Repository State

- [x] Frontend app runs with Vite
- [x] Backend base URL is configured through `VITE_API_BASE_URL`
- [x] `GET /api/snapshots/` is connected
- [x] `GET /api/snapshots/{snapshot_id}/items/` is connected
- [x] Video list ordering UI is split into workflow step components
- [x] Current target order is still frontend-only state
- [x] Read updated `docs/api_spec.md`
- [x] Confirm `POST /api/snapshots/{source_snapshot_id}/targets/`

## Milestone 9: Save Reordered Target Snapshot To Backend

Goal: replace the frontend-only target draft save behavior with backend target snapshot creation.

### Step 1: Confirm the target snapshot API contract

- [x] Read `docs/api_spec.md`
- [x] Confirm endpoint path: `POST /api/snapshots/{source_snapshot_id}/targets/`
- [x] Confirm request body uses `name` and `items`
- [x] Confirm `items[].source_item_id` maps to `SnapshotItem.id`
- [x] Confirm response body is `Snapshot` metadata for the created target snapshot
- [x] Confirm created target order should be loaded with `GET /api/snapshots/{snapshot_id}/items/`
- [x] Confirm validation errors can be handled generically in the first pass

### Step 2: Add frontend API types and function

- [x] Add TypeScript request types for target snapshot creation
- [x] Add `createTargetSnapshot(sourceSnapshotId, payload)` to the API module
- [x] Keep the API function separate from React components
- [x] Avoid changing existing read-only snapshot API functions

### Step 3: Replace local save with a backend mutation

- [ ] Introduce a TanStack Query mutation for creating target snapshots
- [ ] Build request payload from `currentOrderItems`
- [ ] Send each current item as `{ source_item_id: item.id }`
- [ ] Use a simple generated target snapshot name for the first pass
- [ ] Disable the save button while the mutation is pending
- [ ] Show a readable error state if creation fails

### Step 4: Load the created target snapshot items

- [ ] Store the created target snapshot metadata after mutation success
- [ ] Fetch created target snapshot items with `GET /api/snapshots/{target_snapshot_id}/items/`
- [ ] Use backend target snapshot items as the saved target order for review
- [ ] Update review comparison to compare source snapshot items against created target snapshot items
- [ ] Keep local current order state for unsaved edits after a target snapshot is created

### Step 5: Update workflow wording and state labels

- [ ] Rename UI copy from `Save Target Draft` to backend-accurate wording
- [ ] Make it clear that saving creates a new target snapshot version
- [ ] Update overview cards to distinguish source snapshot and target snapshot
- [ ] Remove frontend-only target draft wording where it is no longer accurate

### Step 6: Refresh affected backend data after save

- [ ] Invalidate or refetch `snapshots` after creating a target snapshot
- [ ] Confirm the new target snapshot appears in the snapshot list
- [ ] Avoid automatically switching the selected source snapshot unless the UI intentionally does so

### Step 7: Verify the integration

- [ ] Run lint
- [ ] Run production build
- [ ] Manually verify selecting a snapshot still works
- [ ] Manually verify reordering still works
- [ ] Manually verify saving creates a backend target snapshot
- [ ] Manually verify review shows the created target order
- [ ] Manually verify backend validation errors show a readable message

## Later Backend-Driven Features

These should wait for additional backend API contracts:

- Backend original-vs-target comparison endpoint
- Affected range calculation
- Operation estimate
- Unavailable/private video replacement flow
- YouTube sync start/pause/resume/progress/verification
- Playlist-type-specific ordering semantics for liked videos vs custom playlists

## Immediate Next Step

- [ ] Start Milestone 9, Step 3 by replacing local save with a backend mutation.
