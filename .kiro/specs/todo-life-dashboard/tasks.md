# Implementation Plan: Todo-Life Dashboard

## Overview

Build a fully client-side personal productivity dashboard as three static files (`index.html`, `style.css`, `app.js`). Each task targets one or more of these files and builds incrementally so the app is openable in a browser at every step. No build tools, no dependencies, no server.

---

## Tasks

- [x] 1. Create `index.html` with full page structure and widget markup
  - [x] 1.1 Write the HTML skeleton with `<!DOCTYPE html>`, `<head>` (charset, viewport, title, stylesheet link, script defer), and `<body>`
    - Include `<link rel="stylesheet" href="style.css">` and `<script defer src="app.js"></script>`
    - _Requirements: 9.1, 9.4_
  - [x] 1.2 Add the four widget `<section>` elements inside `<div id="app">` exactly as specified in the design
    - Greeting: `#greeting-time`, `#greeting-date`, `#greeting-text`
    - Timer: `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset`
    - Todo: `#todo-form` with `#todo-input`, submit button, `#todo-error`; `<ul id="todo-list">`
    - Links: `#links-grid`; `#links-form` with `#links-label`, `#links-url`, submit button, `#links-error`
    - _Requirements: 1.1, 2.1, 3.1, 7.1, 8.1_

- [ ] 2. Create `style.css` with design tokens, layout grid, and widget styles
  - [x] 2.1 Define all CSS custom properties in `:root` as specified in the design
    - `--color-bg`, `--color-surface`, `--color-border`, `--color-accent`, `--color-text`, `--color-muted`, `--color-success`, `--color-danger`, `--radius`, `--shadow`, `--font-mono`, `--font-sans`
    - Apply `--color-bg` to `body`, `--font-sans` as default font family, `--color-text` as default color
    - _Requirements: 10.3, 10.4_
  - [x] 2.2 Implement the two-column responsive CSS Grid layout
    - `#app`: `display: grid; grid-template-columns: repeat(2, 1fr)` on desktop
    - `@media (max-width: 767px)`: collapse to single column
    - Ensure viewport widths 320px–1920px remain usable
    - _Requirements: 10.4, 10.5_
  - [x] 2.3 Style each widget `<section>` as a card using design tokens
    - Background `--color-surface`, border `--color-border`, `--radius`, `--shadow`, consistent padding
    - _Requirements: 10.3, 10.4_
  - [-] 2.4 Style the Greeting Widget typography
    - Large clock display, readable date line, prominent greeting text
    - _Requirements: 1.1, 1.2, 10.3_
  - [-] 2.5 Style the Focus Timer widget
    - Monospace font (`--font-mono`) for `#timer-display`, large size
    - Button styles for start/stop/reset using `--color-accent` and `--color-danger`
    - Disabled-state style for the start button
    - _Requirements: 2.1, 2.7_
  - [-] 2.6 Style the Todo List widget
    - Form layout (input + button inline), `<ul>` reset (no bullets)
    - Each `<li>` row: checkbox/toggle, description text, edit and delete controls
    - Completed task: `text-decoration: line-through`, muted color (`--color-muted`)
    - `.error-msg` class: `--color-danger`, small font, hidden by default
    - _Requirements: 3.1, 3.4, 5.2, 5.3_
  - [-] 2.7 Style the Quick Links widget
    - `#links-grid`: CSS Grid or flexbox wrap for link cards
    - Each card: `--color-surface` background, `--color-accent` border or hover, label text, delete button
    - Form layout for label + URL inputs
    - _Requirements: 7.1, 8.1_

- [x] 3. Create `app.js` — StorageService module
  - [x] 3.1 Write the `StorageService` object with `get`, `set`, and `remove` methods
    - `get(key)`: `JSON.parse(localStorage.getItem(key))` wrapped in `try/catch`; return `null` on error
    - `set(key, value)`: `localStorage.setItem(key, JSON.stringify(value))` wrapped in `try/catch`; log warning on quota error
    - `remove(key)`: `localStorage.removeItem(key)`
    - _Requirements: 6.1, 6.2, 7.3, 8.2, 9.5_

- [x] 4. Implement `GreetingWidget` in `app.js`
  - [x] 4.1 Write `GreetingWidget._getGreeting(hour)` pure function
    - Hours 5–11 → "Good Morning"; 12–17 → "Good Afternoon"; 18–20 → "Good Evening"; 21–23 and 0–4 → "Good Night"
    - _Requirements: 1.3, 1.4, 1.5, 1.6_
  - [x] 4.2 Write `GreetingWidget._render(time, date, greeting)` to update `#greeting-time`, `#greeting-date`, `#greeting-text`
    - Time formatted as HH:MM (zero-padded hours and minutes)
    - Date formatted to include weekday name, month name, and day number (e.g., `new Date().toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'})`)
    - _Requirements: 1.1, 1.2_
  - [x] 4.3 Write `GreetingWidget._tick()` and `GreetingWidget.init()`
    - `_tick()`: reads `new Date()`, derives time/date/greeting strings, calls `_render`
    - `init()`: calls `_tick()` immediately, then `setInterval(_tick, 60000)`
    - _Requirements: 1.1, 1.2, 1.3_

- [ ] 5. Implement `TimerWidget` in `app.js`
  - [~] 5.1 Write `TimerWidget._formatTime(seconds)` pure function
    - Input: integer seconds (0–1500); output: `"MM:SS"` string, both parts zero-padded to 2 digits
    - Examples: `1500 → "25:00"`, `90 → "01:30"`, `0 → "00:00"`
    - _Requirements: 2.1, 2.3_
  - [~] 5.2 Write `TimerWidget._render(seconds)` to update `#timer-display`
    - Calls `_formatTime(seconds)` and sets `textContent`
    - _Requirements: 2.1, 2.3_
  - [~] 5.3 Write `TimerWidget._tick()`, `_start()`, `_stop()`, `_reset()`, and `init()`
    - `_tick()`: decrements `_remaining` by 1; calls `_render`; if `_remaining === 0` calls `_stop()` then `window.alert()`
    - `_start()`: guards against duplicate interval; sets `_intervalId = setInterval(_tick, 1000)`; disables `#timer-start`
    - `_stop()`: `clearInterval(_intervalId)`; sets `_intervalId = null`; enables `#timer-start`
    - `_reset()`: calls `_stop()`; sets `_remaining = 1500`; calls `_render(1500)`
    - `init()`: sets `_remaining = 1500`; calls `_render(1500)`; binds click listeners on `#timer-start`, `#timer-stop`, `#timer-reset`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [ ] 6. Implement `TodoWidget` in `app.js`
  - [~] 6.1 Write `TodoWidget._renderItem(task)` to build a `<li>` element for one task
    - Include: checkbox/toggle button (`data-action="toggle" data-id`), description `<span>`, edit button (`data-action="edit" data-id`), delete button (`data-action="delete" data-id`)
    - Apply completed styling class when `task.completed === true`
    - _Requirements: 3.4, 5.1, 5.2, 5.4_
  - [~] 6.2 Write `TodoWidget._render()` to rebuild `#todo-list` from `_tasks`
    - Clear `#todo-list`, then append `_renderItem(task)` for each task in `_tasks`
    - _Requirements: 3.4_
  - [~] 6.3 Write `TodoWidget._save()`, `_add(description)`, `_toggle(id)`, and `_delete(id)`
    - `_save()`: calls `StorageService.set('tdl_tasks', _tasks)`
    - `_add(description)`: validates `description.trim().length > 0`; creates Task object with `id` (`Date.now().toString()`), `description: description.trim()`, `completed: false`, `createdAt: Date.now()`; pushes to `_tasks`; calls `_save()` and `_render()`; shows `#todo-error` on invalid input
    - `_toggle(id)`: finds task by id, flips `completed`; calls `_save()` and `_render()`
    - `_delete(id)`: filters `_tasks` to remove task with matching id; calls `_save()` and `_render()`
    - _Requirements: 3.2, 3.3, 5.2, 5.3, 5.5, 6.1_
  - [~] 6.4 Write `TodoWidget._edit(id, newText)` and inline edit flow
    - `_edit(id, newText)`: validates `newText.trim().length > 0`; updates `task.description`; calls `_save()` and `_render()`; rejects silently (restores original) on empty input
    - In `_renderItem`, when `data-action="edit"` is clicked via delegation: replace description `<span>` with `<input>` pre-populated with current description; show confirm (`data-action="confirm"`) and cancel (`data-action="cancel"`) buttons
    - Cancel: re-render without changes
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  - [~] 6.5 Write `TodoWidget.init()`
    - Load `_tasks` from `StorageService.get('tdl_tasks')` (default to `[]` if null)
    - Call `_render()`
    - Bind delegated `click` listener on `#todo-list` → `_handleListClick(e)` dispatching on `e.target.dataset.action`
    - Bind `submit` listener on `#todo-form` → `_handleFormSubmit(e)` (prevent default, call `_add`)
    - _Requirements: 6.2, 6.3_

- [ ] 7. Implement `LinksWidget` in `app.js`
  - [~] 7.1 Write `LinksWidget._renderCard(link)` to build a card element for one link
    - Card contains: `<a href="{link.url}" target="_blank" rel="noopener">{link.label}</a>` and a delete button (`data-action="delete" data-id`)
    - _Requirements: 7.1, 7.2_
  - [~] 7.2 Write `LinksWidget._render()` to rebuild `#links-grid` from `_links`
    - Clear `#links-grid`, then append `_renderCard(link)` for each link in `_links`
    - _Requirements: 7.1_
  - [~] 7.3 Write `LinksWidget._save()`, `_add(label, url)`, and `_delete(id)`
    - `_save()`: calls `StorageService.set('tdl_links', _links)`
    - `_add(label, url)`: validates `label.trim().length > 0` AND `url` passes `new URL(url)` AND starts with `http://` or `https://`; creates Link object; pushes to `_links`; calls `_save()` and `_render()`; shows `#links-error` on invalid input
    - `_delete(id)`: filters `_links` to remove matching id; calls `_save()` and `_render()`
    - _Requirements: 8.2, 8.3, 8.5_
  - [~] 7.4 Write `LinksWidget.init()`
    - Load `_links` from `StorageService.get('tdl_links')` (default to `[]` if null)
    - Call `_render()`
    - Bind delegated `click` listener on `#links-grid` → `_handleGridClick(e)` dispatching on `data-action`
    - Bind `submit` listener on `#links-form` → `_handleFormSubmit(e)` (prevent default, call `_add`)
    - _Requirements: 7.3, 7.4, 8.1_

- [ ] 8. Wire up `App.init()` to bootstrap all widgets
  - [~] 8.1 Write the `App` object with a single `init()` method
    - Call `GreetingWidget.init()`, `TimerWidget.init()`, `TodoWidget.init()`, `LinksWidget.init()` in sequence
    - Attach `DOMContentLoaded` listener: `document.addEventListener('DOMContentLoaded', App.init)`
    - _Requirements: 9.1, 9.2, 9.4_

- [~] 9. Checkpoint — Open `index.html` in a browser and verify all four widgets render and interact correctly
  - Ensure all widgets display, timer counts down, tasks persist across page reload, links open in new tabs
  - Ask the user if any questions arise before proceeding to polish

- [ ] 10. Final polish — responsive layout, error states, and visual refinements in `style.css` and `app.js`
  - [~] 10.1 Audit and refine responsive behaviour in `style.css`
    - Verify single-column layout at 320px; verify two-column layout at 768px+
    - Add any missing `min-width`/`max-width` constraints so widgets don't overflow
    - _Requirements: 10.5_
  - [~] 10.2 Polish error state visibility in `app.js` and `style.css`
    - Ensure `#todo-error` and `#links-error` are shown with `--color-danger` and hidden after a successful submission or when the user starts typing again
    - _Requirements: 3.3, 8.3_
  - [~] 10.3 Add focus-ring and hover styles for all interactive elements in `style.css`
    - Buttons and links: `:hover` background shift; `:focus-visible` outline using `--color-accent`
    - Ensures 100 ms UI feedback requirement
    - _Requirements: 10.2_
  - [~] 10.4 Verify and tighten whitespace, typography, and visual hierarchy in `style.css`
    - Consistent padding/margin scale; clear heading vs. body text contrast; widget headings if missing
    - _Requirements: 10.3, 10.4_

- [~] 11. Final checkpoint — Ensure all widgets work end-to-end
  - Verify greeting updates, timer starts/stops/resets, tasks add/edit/toggle/delete/persist, links add/delete/persist, layout is responsive
  - Ask the user if any questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP (none in this plan — no test files per project constraints)
- All code lives in exactly three files: `index.html`, `style.css`, `app.js`
- No build tools, no npm, no external libraries — open `index.html` directly in a browser at any step
- Each task references specific requirements for traceability
- Checkpoints (tasks 9 and 11) are manual browser verification steps, not automated tests

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.1"] },
    { "id": 3, "tasks": ["2.4", "2.5", "2.6", "2.7", "4.1"] },
    { "id": 4, "tasks": ["4.2", "5.1"] },
    { "id": 5, "tasks": ["4.3", "5.2", "6.1", "7.1"] },
    { "id": 6, "tasks": ["5.3", "6.2", "7.2"] },
    { "id": 7, "tasks": ["6.3", "7.3"] },
    { "id": 8, "tasks": ["6.4", "7.4"] },
    { "id": 9, "tasks": ["6.5", "8.1"] },
    { "id": 10, "tasks": ["10.1", "10.2", "10.3", "10.4"] }
  ]
}
```
