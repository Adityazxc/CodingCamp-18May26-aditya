# Design Document: Todo-Life Dashboard

## Overview

The Todo-Life Dashboard is a fully client-side personal productivity hub delivered as a set of static files (`index.html`, `style.css`, `app.js`) with zero build steps, zero dependencies, and zero backend. All state is persisted in `localStorage`. The application is structured as four independent widgets rendered inside a single HTML page:

- **Greeting Widget** — live clock, date, and time-of-day greeting
- **Focus Timer** — 25-minute Pomodoro countdown with start / stop / reset
- **Todo List** — add, edit, complete, and delete tasks with automatic persistence
- **Quick Links** — user-defined URL shortcuts that open in a new tab

The design prioritises simplicity: plain ES2020 JavaScript with no transpilation, no module bundler, and no external libraries. Each widget is self-contained in its own JavaScript module object, communicating only through the shared `localStorage` schema and DOM events.

---

## Architecture

### File Structure

```
todo-life-dashboard/
├── index.html   — page skeleton, widget markup, script/style references
├── style.css    — all visual styles, CSS custom properties, responsive layout
└── app.js       — all JavaScript: widget modules + bootstrap
```

All three files are opened directly in a browser (`file://` protocol) or served from any static host. No `package.json`, no build step, no server.

### High-Level Data Flow

```
Browser Load
    │
    ▼
index.html parsed → style.css applied → app.js executed
    │
    ▼
App.init()
    ├── GreetingWidget.init()   → starts 1-min interval, renders time/date/greeting
    ├── TimerWidget.init()      → renders 25:00, binds controls
    ├── TodoWidget.init()       → reads localStorage → renders task list
    └── LinksWidget.init()      → reads localStorage → renders link cards
    
User Interaction
    ├── DOM event fires on widget element
    ├── Widget handler mutates in-memory state
    ├── Widget re-renders affected DOM nodes
    └── Widget writes updated state to localStorage
```

### Module Pattern

Each widget is a plain JavaScript object literal (module pattern) with an `init()` method and private state held in closure variables. No classes, no frameworks.

```
app.js
├── StorageService   — thin wrapper around localStorage (get/set/remove)
├── GreetingWidget   — { init, _tick, _getGreeting, _render }
├── TimerWidget      — { init, _start, _stop, _reset, _tick, _render }
├── TodoWidget       — { init, _add, _edit, _toggle, _delete, _save, _render }
├── LinksWidget      — { init, _add, _delete, _save, _render }
└── App              — { init }  — calls each widget's init()
```

---

## Components and Interfaces

### index.html — Widget Markup

```html
<body>
  <div id="app">
    <!-- Greeting Widget -->
    <section id="greeting-widget">
      <div id="greeting-time"></div>
      <div id="greeting-date"></div>
      <div id="greeting-text"></div>
    </section>

    <!-- Focus Timer Widget -->
    <section id="timer-widget">
      <div id="timer-display">25:00</div>
      <div id="timer-controls">
        <button id="timer-start">Start</button>
        <button id="timer-stop">Stop</button>
        <button id="timer-reset">Reset</button>
      </div>
    </section>

    <!-- Todo List Widget -->
    <section id="todo-widget">
      <form id="todo-form">
        <input id="todo-input" type="text" placeholder="Add a task…" />
        <button type="submit">Add</button>
        <span id="todo-error" class="error-msg" hidden></span>
      </form>
      <ul id="todo-list"></ul>
    </section>

    <!-- Quick Links Widget -->
    <section id="links-widget">
      <div id="links-grid"></div>
      <form id="links-form">
        <input id="links-label" type="text" placeholder="Label" />
        <input id="links-url"   type="url"  placeholder="https://…" />
        <button type="submit">Add Link</button>
        <span id="links-error" class="error-msg" hidden></span>
      </form>
    </section>
  </div>
</body>
```

### GreetingWidget Interface

| Function | Signature | Description |
|---|---|---|
| `init()` | `() → void` | Renders immediately, starts `setInterval` every 60 s |
| `_tick()` | `() → void` | Called by interval; reads `new Date()`, calls `_render` |
| `_getGreeting(hour)` | `(number) → string` | Pure function: maps hour (0–23) to greeting string |
| `_render(time, date, greeting)` | `(string, string, string) → void` | Updates the three DOM nodes |

### TimerWidget Interface

| Function | Signature | Description |
|---|---|---|
| `init()` | `() → void` | Sets `_remaining = 1500`, renders, binds button events |
| `_start()` | `() → void` | Starts `setInterval` every 1 s; disables Start button |
| `_stop()` | `() → void` | Clears interval; enables Start button |
| `_reset()` | `() → void` | Clears interval; sets `_remaining = 1500`; re-renders |
| `_tick()` | `() → void` | Decrements `_remaining`; calls `_render`; fires alert at 0 |
| `_render(seconds)` | `(number) → void` | Formats MM:SS and updates `#timer-display` |
| `_formatTime(seconds)` | `(number) → string` | Pure function: `1500 → "25:00"`, `90 → "01:30"` |

### TodoWidget Interface

| Function | Signature | Description |
|---|---|---|
| `init()` | `() → void` | Loads from storage, renders list, binds form submit |
| `_add(description)` | `(string) → void` | Validates, creates Task object, appends, saves, re-renders |
| `_edit(id, newText)` | `(string, string) → void` | Validates, updates task in `_tasks`, saves, re-renders |
| `_toggle(id)` | `(string) → void` | Flips `completed` flag, saves, re-renders |
| `_delete(id)` | `(string) → void` | Removes task from `_tasks`, saves, re-renders |
| `_save()` | `() → void` | Writes `_tasks` array to `StorageService` |
| `_render()` | `() → void` | Rebuilds `#todo-list` from `_tasks` |
| `_renderItem(task)` | `(Task) → HTMLElement` | Returns a `<li>` element for one task |

### LinksWidget Interface

| Function | Signature | Description |
|---|---|---|
| `init()` | `() → void` | Loads from storage, renders grid, binds form submit |
| `_add(label, url)` | `(string, string) → void` | Validates, creates Link object, appends, saves, re-renders |
| `_delete(id)` | `(string) → void` | Removes link from `_links`, saves, re-renders |
| `_save()` | `() → void` | Writes `_links` array to `StorageService` |
| `_render()` | `() → void` | Rebuilds `#links-grid` from `_links` |
| `_renderCard(link)` | `(Link) → HTMLElement` | Returns a card element for one link |

### StorageService Interface

| Function | Signature | Description |
|---|---|---|
| `get(key)` | `(string) → any \| null` | `JSON.parse(localStorage.getItem(key))` |
| `set(key, value)` | `(string, any) → void` | `localStorage.setItem(key, JSON.stringify(value))` |
| `remove(key)` | `(string) → void` | `localStorage.removeItem(key)` |

---

## Data Models

### localStorage Key Schema

| Key | Type | Description |
|---|---|---|
| `tdl_tasks` | `Task[]` | Array of all task objects |
| `tdl_links` | `Link[]` | Array of all quick-link objects |

The `tdl_` prefix namespaces the app's keys to avoid collisions with other apps sharing the same origin.

### Task Object

```js
{
  id:          string,   // crypto.randomUUID() or Date.now().toString()
  description: string,   // non-empty, trimmed text
  completed:   boolean,  // false = incomplete, true = complete
  createdAt:   number    // Unix timestamp ms (Date.now())
}
```

Example:
```json
{
  "id": "1717000000000",
  "description": "Write design document",
  "completed": false,
  "createdAt": 1717000000000
}
```

### Link Object

```js
{
  id:        string,  // crypto.randomUUID() or Date.now().toString()
  label:     string,  // non-empty display name
  url:       string,  // valid URL string (passes URL constructor check)
  createdAt: number   // Unix timestamp ms
}
```

Example:
```json
{
  "id": "1717000001000",
  "label": "GitHub",
  "url": "https://github.com",
  "createdAt": 1717000001000
}
```

### Validation Rules

| Field | Rule |
|---|---|
| Task `description` | `description.trim().length > 0` |
| Link `label` | `label.trim().length > 0` |
| Link `url` | Passes `new URL(url)` without throwing; must start with `http://` or `https://` |

---

## UI Layout

### Responsive Grid

```
Desktop (≥ 768px)                Mobile (< 768px)
┌──────────────┬──────────────┐  ┌──────────────────────┐
│  Greeting    │  Focus Timer │  │       Greeting        │
├──────────────┼──────────────┤  ├──────────────────────┤
│  Todo List   │ Quick Links  │  │     Focus Timer       │
└──────────────┴──────────────┘  ├──────────────────────┤
                                  │      Todo List        │
                                  ├──────────────────────┤
                                  │     Quick Links       │
                                  └──────────────────────┘
```

CSS Grid with `grid-template-columns: repeat(2, 1fr)` on desktop, collapsing to a single column via a `@media (max-width: 767px)` breakpoint.

### Visual Design Tokens (CSS Custom Properties)

```css
:root {
  --color-bg:        #0f172a;   /* dark navy background */
  --color-surface:   #1e293b;   /* widget card background */
  --color-border:    #334155;   /* subtle borders */
  --color-accent:    #6366f1;   /* indigo accent (buttons, focus rings) */
  --color-text:      #f1f5f9;   /* primary text */
  --color-muted:     #94a3b8;   /* secondary / muted text */
  --color-success:   #22c55e;   /* completed task indicator */
  --color-danger:    #ef4444;   /* delete / error */
  --radius:          0.75rem;
  --shadow:          0 4px 24px rgba(0,0,0,0.4);
  --font-mono:       'Courier New', monospace;  /* timer display */
  --font-sans:       system-ui, sans-serif;
}
```

---

## Event Handling Approach

All event listeners are attached once during `init()` using **event delegation** on container elements where multiple child items share the same action type (todo list, links grid). This avoids re-binding listeners on every re-render.

```
#todo-list  (click)  → TodoWidget._handleListClick(e)
    e.target.dataset.action === 'toggle'  → _toggle(id)
    e.target.dataset.action === 'edit'    → _startEdit(id)
    e.target.dataset.action === 'delete'  → _delete(id)
    e.target.dataset.action === 'confirm' → _confirmEdit(id)
    e.target.dataset.action === 'cancel'  → _cancelEdit(id)

#links-grid (click)  → LinksWidget._handleGridClick(e)
    e.target.dataset.action === 'delete'  → _delete(id)

#todo-form  (submit) → TodoWidget._handleFormSubmit(e)
#links-form (submit) → LinksWidget._handleFormSubmit(e)
#timer-start (click) → TimerWidget._start()
#timer-stop  (click) → TimerWidget._stop()
#timer-reset (click) → TimerWidget._reset()
```

Each interactive element carries `data-action` and `data-id` attributes set during render, so the delegated handler can identify the target without traversing the DOM.

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` read returns `null` | `StorageService.get` returns `null`; widget initialises with empty array |
| `localStorage` read returns malformed JSON | `JSON.parse` wrapped in `try/catch`; returns `null` on error; widget initialises with empty array |
| `localStorage` write fails (quota exceeded) | `StorageService.set` wrapped in `try/catch`; logs warning to console; UI state is still updated in memory |
| Empty task submission | Inline `#todo-error` message shown; input retains focus |
| Empty/invalid link submission | Inline `#links-error` message shown; inputs retain focus |
| Invalid URL (fails `new URL()`) | Treated as invalid; `#links-error` shown |
| Timer already running on Start click | Start button is disabled while `_intervalId` is set; duplicate timers are impossible |
| Timer reaches 00:00 | `clearInterval` called; `window.alert()` fires with completion message |

---


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do.*

---

### Property 1: Greeting hour mapping is exhaustive and correct

*For any* integer hour in the range 0–23, `_getGreeting(hour)` SHALL return exactly one of the four greeting strings, and the returned string SHALL match the time-range rule: hours 5–11 → "Good Morning", hours 12–17 → "Good Afternoon", hours 18–20 → "Good Evening", hours 21–23 and 0–4 → "Good Night".

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 2: Time display format is always HH:MM

*For any* hour (0–23) and minute (0–59), the time-formatting function SHALL produce a string that matches the pattern `^\d{2}:\d{2}$`, with the hour and minute values zero-padded to two digits.

**Validates: Requirements 1.1**

---

### Property 3: Date display contains weekday, month name, and day number

*For any* `Date` object, the date-formatting function SHALL produce a string that contains a day-of-week name (e.g., "Monday"), a month name (e.g., "January"), and a numeric day-of-month value.

**Validates: Requirements 1.2**

---

### Property 4: Timer tick decrements remaining time by exactly one second

*For any* remaining time value greater than 0, calling `_tick()` once SHALL decrement `_remaining` by exactly 1.

**Validates: Requirements 2.2, 2.3**

---

### Property 5: Timer stop preserves remaining time

*For any* remaining time value, calling `_stop()` SHALL leave `_remaining` unchanged.

**Validates: Requirements 2.4**

---

### Property 6: Timer start disables the start button

*For any* timer state, after `_start()` is called, the start button SHALL have the `disabled` attribute set, preventing duplicate timer activation.

**Validates: Requirements 2.7**

---

### Property 7: Adding a valid task creates an incomplete task with the correct description

*For any* non-empty, non-whitespace string `description`, calling `_add(description)` SHALL append exactly one new Task to `_tasks` with `completed === false` and `description === description.trim()`.

**Validates: Requirements 3.2**

---

### Property 8: Whitespace-only input is rejected for both tasks and edits

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), calling `_add(str)` or `_edit(id, str)` SHALL leave the task collection unchanged and SHALL not create or modify any task.

**Validates: Requirements 3.3, 4.4**

---

### Property 9: Task render output contains description and completion indicator

*For any* `Task` object, `_renderItem(task)` SHALL return an HTML element whose text content includes `task.description` and whose structure includes a visual completion indicator (a checkbox or element with a completion-state class).

**Validates: Requirements 3.4**

---

### Property 10: Edit round-trip — cancel preserves original description

*For any* task with description `d`, entering edit mode (which pre-populates the input with `d`) and then cancelling SHALL leave `task.description === d` unchanged.

**Validates: Requirements 4.2, 4.5**

---

### Property 11: Confirming an edit with a valid value updates the description

*For any* task and any non-empty, non-whitespace string `newText`, calling `_edit(id, newText)` SHALL update the task's `description` to `newText.trim()` and leave all other task fields unchanged.

**Validates: Requirements 4.3**

---

### Property 12: Completion toggle is its own inverse

*For any* task, toggling completion twice SHALL restore the task to its original `completed` state. Equivalently: toggling an incomplete task sets `completed = true`; toggling a complete task sets `completed = false`.

**Validates: Requirements 5.2, 5.3**

---

### Property 13: Deleting a task removes it from the collection

*For any* task list containing a task with id `id`, calling `_delete(id)` SHALL result in a task list that contains no task with that `id`, and the list length SHALL decrease by exactly 1.

**Validates: Requirements 5.5**

---

### Property 14: Task persistence round-trip

*For any* sequence of task mutations (add, edit, toggle, delete), after each mutation the value returned by `StorageService.get('tdl_tasks')` SHALL be deeply equal to the current in-memory `_tasks` array. Conversely, for any array of tasks written to `'tdl_tasks'`, calling `TodoWidget.init()` SHALL produce a `_tasks` array deeply equal to the stored array.

**Validates: Requirements 6.1, 6.2**

---

### Property 15: Link render output contains the link label

*For any* `Link` object, `_renderCard(link)` SHALL return an HTML element whose text content includes `link.label`.

**Validates: Requirements 7.1**

---

### Property 16: Link persistence round-trip

*For any* array of links written to `'tdl_links'`, calling `LinksWidget.init()` SHALL produce a `_links` array deeply equal to the stored array. After adding a valid link via `_add(label, url)`, `StorageService.get('tdl_links')` SHALL reflect the updated collection.

**Validates: Requirements 7.3, 8.2**

---

### Property 17: Invalid link input is rejected

*For any* submission where `label.trim().length === 0` or where `url` fails the `new URL()` constructor, calling `_add(label, url)` SHALL leave `_links` unchanged.

**Validates: Requirements 8.3**


