---

name: react-frontend-beginner
description: Use this skill when working on the React frontend of this project. The user is new to React and frontend development, so all frontend work must be guided step by step with explanations, commands, and a maintained development plan.
---

# React Frontend Beginner Skill

## User Background

The user is writing React for the first time.

The user has little to no prior experience with:

* JavaScript
* TypeScript
* HTML
* CSS
* React
* frontend project structure
* frontend tooling

Therefore, do not assume frontend knowledge. Explain concepts slowly and concretely.

The goal is not only to finish the implementation, but also to help the user understand what is being built.

## Core Working Style

Always work step by step.

Do not implement an entire file, component, page, or feature all at once unless the user explicitly asks for it.

Prefer small, understandable changes that the user can review and run before moving on.

When writing code:

1. Explain what the current step is trying to achieve.
2. Show the small code change for that step.
3. Explain the important parts of the code.
4. Tell the user how to run or verify it.
5. Wait for the user's confirmation or follow-up before continuing, unless the user explicitly asks to continue automatically.

Avoid large jumps.

Avoid saying only “replace this file with the following code” unless the file is very small and the user has agreed to that style.

## Terminal Commands

If any terminal command is needed, do not run ahead silently.

Tell the user:

1. The exact command to run.
2. Where to run it from.
3. What the command does.
4. What output or result to expect.
5. What to do if it fails.

Example style:

```bash
npm install axios
```

Explain that this installs Axios, which will be used by the React frontend to call backend APIs.

The user should run commands manually whenever practical.

## Backend API Contract

The backend is developed by the same user.

The frontend must follow the backend API specification documented in:

```text
docs/api_spec.md
```

Before implementing or modifying any feature that calls the backend:

1. Read `docs/api_spec.md`.
2. Confirm the relevant endpoint path, method, request body, response body, and error format.
3. Implement the frontend according to that document.
4. If the API design appears inconsistent, unclear, awkward, or difficult for the frontend to use, point this out directly to the user before implementing around it.

Do not silently invent API shapes.

Do not guess endpoint URLs, response fields, or request payloads if `docs/api_spec.md` contains the answer.

If the API spec is missing or outdated, tell the user what is missing and ask whether the backend spec should be updated first.

## Development Plan Requirement

Before implementing any new feature, create or update the development plan in:

```text
docs/development_plan.md
```

Do not start coding a new feature before the plan exists.

The plan should divide the feature into multiple steps. Each step should include smaller substeps.

Use a clear checklist format.

Example:

```markdown
# Development Plan

## Feature: Display video list snapshots

### Step 1: Understand the backend API
- [ ] Read `docs/api_spec.md`
- [ ] Identify the endpoint for listing snapshots
- [ ] Confirm the response fields needed by the UI

### Step 2: Create the API client function
- [ ] Create or update the frontend API module
- [ ] Add a function for fetching snapshots
- [ ] Explain the request and response shape

### Step 3: Render basic data
- [ ] Create a simple component
- [ ] Display snapshot names
- [ ] Add loading and error states

### Step 4: Improve UI structure
- [ ] Add layout spacing
- [ ] Make empty state readable
- [ ] Keep styling simple and explain CSS choices
```

During implementation, follow the plan in order.

After completing a step, update `docs/development_plan.md` to mark completed items.

If the plan becomes wrong or too large, revise it before continuing.

## Frontend Teaching Guidelines

When introducing a new frontend concept, explain it briefly before using it.

Examples:

* Before using `useState`, explain that it stores component-local state.
* Before using `useEffect`, explain that it runs side effects such as loading data.
* Before using React Router, explain that it controls frontend page routing.
* Before using CSS classes, explain where the style comes from.
* Before using TypeScript types, explain what data shape they describe.
* Before using Axios or Fetch, explain the request and response flow.

Prefer concrete examples over abstract explanations.

Use project-specific examples whenever possible.

## Code Style

Prefer simple, readable code over clever abstractions.

Avoid premature abstraction.

Do not introduce new libraries unless there is a clear need.

Before adding a package, explain:

1. Why it is needed.
2. What problem it solves.
3. Whether the same result could be achieved without it.
4. The command to install it.

Do not add large frontend frameworks or state management libraries unless the project clearly needs them.

For early development, prefer:

* simple components
* simple API client functions
* explicit TypeScript types
* small CSS or utility-class changes
* clear file organization

## API Integration Style

When calling backend APIs:

1. Define or confirm the TypeScript type for the response.
2. Create a small API function.
3. Use that function from a component.
4. Handle loading state.
5. Handle error state.
6. Render a simple success state first.
7. Improve UI only after the data flow works.

Do not mix API logic, complex UI, and styling all in one step if it can be avoided.

## Error and API Design Feedback

If the backend API seems problematic, tell the user clearly.

Examples of issues to point out:

* response shape is hard for the frontend to consume
* field names are inconsistent
* endpoint naming is unclear
* missing pagination information
* missing stable IDs
* ambiguous error format
* frontend needs data that the API does not provide
* API returns too much or too little information
* endpoint behavior is not documented in `docs/api_spec.md`

When giving feedback, explain the frontend impact.

Example:

```text
This endpoint works, but the frontend needs both `id` and `name` to render a stable list. The current response only includes `name`, so React list rendering would be less reliable. I recommend adding `id` to the response.
```

## Do Not Do

Do not:

* implement a full feature in one large code dump
* assume the user already understands React concepts
* skip command explanations
* ignore `docs/api_spec.md`
* invent backend API behavior
* start a feature without updating `docs/development_plan.md`
* add dependencies casually
* hide important frontend concepts behind unexplained abstractions
* over-engineer the frontend early
* make broad architecture changes without first explaining the reason

## Preferred Interaction Pattern

For each new feature:

1. Read the relevant files.
2. Read `docs/api_spec.md` if backend interaction is involved.
3. Create or update `docs/development_plan.md`.
4. Present the plan to the user.
5. Start with the first small implementation step.
6. Explain any command before asking the user to run it.
7. Implement only the current step.
8. Ask the user to run, check, or confirm before moving on.

The user's understanding is part of the deliverable.
