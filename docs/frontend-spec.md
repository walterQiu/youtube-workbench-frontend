# YouTube Liked Videos Organizer — Frontend Specification

## 1. Project Overview

This repository contains the frontend application for the YouTube Liked Videos Organizer.

The application provides a graphical interface for viewing, reorganizing, reviewing, and synchronizing the order of videos in a user's YouTube Liked Videos list.

The frontend communicates with a separate backend service. It does not call the YouTube Data API directly and does not own the synchronization logic.

## 2. Project Goals

The frontend should allow the user to:

- View the current YouTube Liked Videos list.
- View video metadata such as title, thumbnail, channel, availability, and current position.
- Rearrange videos by moving a video from one position to another.
- Replace an unavailable video with another video selected by the user.
- Save a modified target order.
- Compare the original order with the modified order.
- Review the affected range and estimated synchronization work before execution.
- Start, pause, resume, and monitor the synchronization process.
- View synchronization errors and progress.
- Confirm whether the final YouTube order matches the desired order.

The interface should be visually polished and suitable for regular personal use.

## 3. Scope

The frontend only manages videos that are already represented in the user's saved Liked Videos state or are explicitly selected as replacements.

The frontend does not provide:

- Video downloading.
- Video recommendations.
- Subscription management.
- Comment management.
- Watch history management.
- General-purpose playlist management.
- Direct YouTube API access from the browser.
- Multi-user account management.

## 4. Main User Flows

### 4.1 Load Liked Videos

The user can request the current Liked Videos list from the backend and view the saved result.

### 4.2 Reorder Videos

The user can:

- Drag and drop videos to change their positions.
- Move a selected video to a specific index.
- Undo or reset unsaved ordering changes.
- Save the modified order as the desired target order.

### 4.3 Replace an Unavailable Video

The user can select an unavailable video and provide a replacement video.

The replacement should occupy the unavailable video's intended position in the target order.

### 4.4 Compare Orders

The user can compare:

- The original saved order.
- The modified target order.

The interface should clearly show:

- Changed items.
- Original and target positions.
- The smallest affected section identified by the backend.
- The estimated number of operations required.

### 4.5 Execute and Monitor Synchronization

The user can:

- Review the synchronization plan.
- Start synchronization.
- Pause synchronization when supported by the backend.
- Resume an interrupted synchronization.
- Monitor completed, pending, and failed operations.
- See when execution is paused because of quota limitations.
- View the final verification result.

## 5. Main Interface Areas

The application should include the following main areas:

- Liked Videos list.
- Order editing view.
- Order comparison view.
- Synchronization plan and progress view.
- Settings or connection status view.

The exact page layout and navigation structure are not fixed at this stage.

## 6. User Interface Requirements

The interface should:

- Display video thumbnails and metadata clearly.
- Support large ordered lists.
- Make drag-and-drop behavior understandable.
- Clearly distinguish available and unavailable videos.
- Show unsaved changes.
- Require confirmation before destructive synchronization actions.
- Display loading, success, warning, and error states.
- Show synchronization progress in a persistent and readable way.
- Support responsive layouts where practical.
- Prioritize desktop use.

## 7. Frontend Responsibilities

The frontend is responsible for:

- Rendering application data.
- Managing temporary UI state.
- Collecting user input.
- Sending requests to the backend.
- Displaying backend validation errors.
- Displaying synchronization state and progress.
- Managing drag-and-drop interactions.
- Providing a polished user experience.

The frontend is not responsible for:

- YouTube OAuth token storage.
- YouTube API calls.
- Reorder-plan calculation.
- Quota accounting.
- Persistent synchronization checkpoints.
- Final order verification logic.

## 8. Initial Technology Stack

### Core

- React
- React DOM
- TypeScript
- Vite

### Navigation

- React Router

### Backend Communication and Server State

- Axios
- TanStack Query

### Drag and Drop

- dnd-kit

Expected packages may include:

- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`

### Styling and UI Components

- Tailwind CSS
- shadcn/ui
- Lucide React

Related utility packages may include:

- `clsx`
- `tailwind-merge`
- `class-variance-authority`

### Forms and Validation

- React Hook Form
- Zod
- `@hookform/resolvers`

These should be added when form complexity justifies them.

### Testing

- Vitest
- React Testing Library
- `@testing-library/jest-dom`
- `@testing-library/user-event`
- jsdom

### Code Quality

- ESLint
- Prettier

## 9. Initial Development Priorities

The first frontend milestone should focus on:

1. Establishing the React and TypeScript project.
2. Creating the main application layout.
3. Displaying mock video data.
4. Supporting basic list reordering.
5. Connecting to the backend once the relevant endpoints are available.
6. Saving and displaying the target order.
7. Adding comparison and synchronization progress views.

Detailed API contracts and component structures are intentionally excluded from this specification.

## 10. Non-Goals for the Initial Version

The initial version does not need:

- Server-side rendering.
- Mobile-first optimization.
- Offline-first behavior.
- Real-time WebSocket communication.
- Global state libraries such as Redux.
- Electron or Tauri packaging.
- Automated deployment.
- Public hosting.
- Multiple themes beyond basic light and dark support, if included.

## 11. Repository Boundary

This repository contains only frontend-related code and configuration.

Backend code, database models, YouTube API integration, OAuth handling, synchronization logic, and persistent job state belong to the separate backend repository.
