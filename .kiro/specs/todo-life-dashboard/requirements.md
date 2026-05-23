# Requirements Document

## Introduction

The Todo-Life Dashboard is a client-side, single-page web application that serves as a personal productivity hub. It combines a contextual greeting with the current time and date, a Pomodoro-style focus timer, a persistent to-do list, and a quick-access links panel. All data is stored in the browser's Local Storage — no backend or account required. The app must run in any modern browser as a standalone HTML file or browser extension.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **User**: The person interacting with the Dashboard in a browser.
- **Greeting_Widget**: The UI component that displays the current time, date, and a time-of-day greeting.
- **Focus_Timer**: The UI component that implements a 25-minute countdown timer.
- **Todo_List**: The UI component that manages the User's task items.
- **Task**: A single to-do item with a text description and a completion state.
- **Quick_Links**: The UI component that displays and manages a set of User-defined website shortcuts.
- **Link**: A single quick-access entry consisting of a label and a URL.
- **Local_Storage**: The browser's `localStorage` API used for client-side data persistence.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari at their current stable release.

---

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a User, I want to see the current time, date, and a personalized greeting, so that I have immediate context when I open the Dashboard.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time in HH:MM format, updated every minute.
2. THE Greeting_Widget SHALL display the current date including the day of the week, month, and day number.
3. WHEN the current local time is between 05:00 and 11:59, THE Greeting_Widget SHALL display the greeting "Good Morning".
4. WHEN the current local time is between 12:00 and 17:59, THE Greeting_Widget SHALL display the greeting "Good Afternoon".
5. WHEN the current local time is between 18:00 and 20:59, THE Greeting_Widget SHALL display the greeting "Good Evening".
6. WHEN the current local time is between 21:00 and 04:59, THE Greeting_Widget SHALL display the greeting "Good Night".

---

### Requirement 2: Focus Timer

**User Story:** As a User, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can manage focused work sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise with a countdown value of 25 minutes and 00 seconds (25:00).
2. WHEN the User activates the start control, THE Focus_Timer SHALL begin counting down one second per second.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the User activates the stop control, THE Focus_Timer SHALL pause the countdown and retain the current remaining time.
5. WHEN the User activates the reset control, THE Focus_Timer SHALL stop any active countdown and restore the displayed time to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and notify the User with a browser alert or audible signal.
7. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL disable the start control to prevent duplicate timers.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a User, I want to add tasks to a list and see them displayed, so that I can track what I need to do.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input field and a submit control for entering new Tasks.
2. WHEN the User submits a non-empty task description, THE Todo_List SHALL append the new Task to the list with a completion state of incomplete.
3. IF the User submits an empty or whitespace-only task description, THEN THE Todo_List SHALL reject the submission and display an inline validation message.
4. THE Todo_List SHALL display each Task with its description text and a visual indicator of its completion state.

---

### Requirement 4: To-Do List — Edit Tasks

**User Story:** As a User, I want to edit existing task descriptions, so that I can correct or update tasks without deleting and re-adding them.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an edit control for each Task.
2. WHEN the User activates the edit control for a Task, THE Todo_List SHALL replace the Task's display text with an editable input field pre-populated with the current description.
3. WHEN the User confirms the edit with a non-empty value, THE Todo_List SHALL update the Task's description to the new value.
4. IF the User confirms the edit with an empty or whitespace-only value, THEN THE Todo_List SHALL reject the update and retain the original description.
5. WHEN the User cancels the edit, THE Todo_List SHALL restore the Task's original description without modification.

---

### Requirement 5: To-Do List — Complete and Delete Tasks

**User Story:** As a User, I want to mark tasks as done and delete tasks I no longer need, so that I can keep my list current.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a completion toggle control for each Task.
2. WHEN the User activates the completion toggle for an incomplete Task, THE Todo_List SHALL mark the Task as complete and apply a distinct visual style (e.g., strikethrough).
3. WHEN the User activates the completion toggle for a complete Task, THE Todo_List SHALL mark the Task as incomplete and remove the complete visual style.
4. THE Todo_List SHALL provide a delete control for each Task.
5. WHEN the User activates the delete control for a Task, THE Todo_List SHALL remove the Task from the list permanently.

---

### Requirement 6: To-Do List — Persistence

**User Story:** As a User, I want my tasks to be saved automatically, so that my list is still there when I reopen the Dashboard.

#### Acceptance Criteria

1. WHEN any Task is added, edited, completed, or deleted, THE Todo_List SHALL write the current task collection to Local_Storage.
2. WHEN the Dashboard loads, THE Todo_List SHALL read the task collection from Local_Storage and render all previously saved Tasks.
3. IF no task data exists in Local_Storage, THEN THE Todo_List SHALL render an empty list with no error.

---

### Requirement 7: Quick Links — Display and Open

**User Story:** As a User, I want to see my saved website shortcuts and open them with one click, so that I can navigate to my favourite sites quickly.

#### Acceptance Criteria

1. THE Quick_Links SHALL display each saved Link as a labelled button or card.
2. WHEN the User activates a Link, THE Quick_Links SHALL open the associated URL in a new browser tab.
3. WHEN the Dashboard loads, THE Quick_Links SHALL read the link collection from Local_Storage and render all previously saved Links.
4. IF no link data exists in Local_Storage, THEN THE Quick_Links SHALL render an empty state with no error.

---

### Requirement 8: Quick Links — Add and Delete

**User Story:** As a User, I want to add and remove website shortcuts, so that I can customise my quick-access panel.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide input fields for a link label and a URL, and a submit control for adding a new Link.
2. WHEN the User submits a Link with a non-empty label and a valid URL, THE Quick_Links SHALL append the new Link to the panel and save the updated collection to Local_Storage.
3. IF the User submits a Link with an empty label or an empty URL, THEN THE Quick_Links SHALL reject the submission and display an inline validation message.
4. THE Quick_Links SHALL provide a delete control for each Link.
5. WHEN the User activates the delete control for a Link, THE Quick_Links SHALL remove the Link from the panel and save the updated collection to Local_Storage.

---

### Requirement 9: Technical Constraints

**User Story:** As a User, I want the Dashboard to work without installation or a server, so that I can use it immediately in any modern browser.

#### Acceptance Criteria

1. THE Dashboard SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no external frameworks or libraries.
2. THE Dashboard SHALL operate entirely client-side with no backend server dependency.
3. THE Dashboard SHALL function correctly in the current stable release of Chrome, Firefox, Edge, and Safari.
4. THE Dashboard SHALL be usable as a standalone HTML file opened directly in a browser.
5. THE Dashboard SHALL use only the browser Local_Storage API for data persistence; no cookies, IndexedDB, or remote storage SHALL be used.

---

### Requirement 10: Non-Functional — Performance and Visual Design

**User Story:** As a User, I want the Dashboard to load quickly and look clean, so that it is pleasant and efficient to use every day.

#### Acceptance Criteria

1. THE Dashboard SHALL render and become interactive within 2 seconds on a standard desktop connection.
2. WHEN the User interacts with any control, THE Dashboard SHALL reflect the change in the UI within 100 milliseconds.
3. THE Dashboard SHALL apply a consistent visual hierarchy with clear typographic contrast between headings, labels, and body text.
4. THE Dashboard SHALL use a clean, minimal layout with sufficient whitespace so that each widget is visually distinct.
5. THE Dashboard SHALL be responsive and remain usable at viewport widths between 320px and 1920px.
