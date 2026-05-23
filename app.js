'use strict';

/* ============================================================
   STORAGE SERVICE
   ============================================================ */
const StorageService = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { }
  },
  remove(key) {
    localStorage.removeItem(key);
  }
};

/* ============================================================
   MAIN APP (WAIT DOM READY)
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {

  /* ============================================================
     GREETING WIDGET (FIXED - SINGLE VERSION)
     ============================================================ */
  function updateGreeting() {
    const now = new Date();

    const time = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const date = now.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const hour = now.getHours();
    let greeting = "";

    const username =
      localStorage.getItem("username") || "";

    if (hour < 12)
      greeting = `🌞 Good Morning ${username}`;
    else if (hour < 15)
      greeting = `☀️ Good Afternoon ${username}`;
    else if (hour < 18)
      greeting = `🌤️ Good Evening ${username}`;
    else
      greeting = `🌙 Good Night ${username}`;

    document.getElementById("greeting-time").textContent = time;
    document.getElementById("greeting-date").textContent = date;
    document.getElementById("greeting-text").textContent = greeting;
  }

  setInterval(updateGreeting, 1000);
  updateGreeting();


  /* ============================================================
     FOCUS TIMER (25 MIN POMODORO)
     ============================================================ */
  let time = 25 * 60;
  let interval = null;
  let isRunning = false;

  const display = document.getElementById("timer-display");
  const startBtn = document.getElementById("timer-start");
  const stopBtn = document.getElementById("timer-stop");
  const resetBtn = document.getElementById("timer-reset");

  function updateDisplay() {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;

    display.textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0");
  }

  function startTimer() {
    if (isRunning) return;

    isRunning = true;

    interval = setInterval(() => {
      if (time > 0) {
        time--;
        updateDisplay();
      } else {
        clearInterval(interval);
        isRunning = false;
        alert("Time's up! 🔔");
      }
    }, 1000);
  }

  function stopTimer() {
    clearInterval(interval);
    isRunning = false;
  }

  function resetTimer() {
    clearInterval(interval);
    isRunning = false;
    time = 25 * 60;
    updateDisplay();
  }

  startBtn.addEventListener("click", startTimer);
  stopBtn.addEventListener("click", stopTimer);
  resetBtn.addEventListener("click", resetTimer);

  updateDisplay();

});

/* ============================================================
   TODO LIST WITH LOCAL STORAGE
   ============================================================ */

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
/* SAVE */
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}


/* Render Todos */
function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo, index) => {
    const li = document.createElement("li");

    li.className = "flex items-center justify-between gap-3 bg-slate-900 px-4 py-3 rounded-xl";

    li.innerHTML = `
      <div class="flex items-center gap-3 flex-1">

        <input type="checkbox" data-action="toggle" ${todo.completed ? "checked" : ""} />

        <span class="${todo.completed ? "line-through text-gray-400" : ""}">
          ${todo.text}
        </span>

        <input type="text" value="${todo.text}" class="hidden w-full bg-slate-800 px-2 py-1 rounded" data-action="edit-input" />
      </div>

      <div class="flex gap-2">
        <button data-action="edit" class="bg-indigo-500 px-3 py-1 rounded">Edit</button>
        <button data-action="delete" class="bg-red-500 px-3 py-1 rounded">Delete</button>
        <button data-action="save" class="bg-green-500 px-3 py-1 rounded hidden">Save</button>
      </div>
    `;

    todoList.appendChild(li);
  });

  saveTodos();
}


/* Add Todo */
todoForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = todoInput.value.trim();
  if (!value) return;

  // prevent duplicate
  if (todos.some(t => t.text === value)) {
    alert("Task already exists!");
    return;
  }

  todos.push({
    text: value,
    completed: false
  });

  todoInput.value = "";
  renderTodos();
});
/* ACTIONS (EDIT / DELETE / TOGGLE / SAVE) */
todoList.addEventListener("click", (e) => {
  const index = e.target.closest("li")?.dataset.index;
});


/* Delegation FULL FIX */
todoList.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  const index = [...todoList.children].indexOf(li);

  const action = e.target.dataset.action;

  if (action === "delete") {
    todos.splice(index, 1);
    renderTodos();
  }

  if (action === "toggle") {
    todos[index].completed = !todos[index].completed;
    renderTodos();
  }

  if (action === "edit") {
    const span = li.querySelector("span");
    const input = li.querySelector('[data-action="edit-input"]');
    const saveBtn = li.querySelector('[data-action="save"]');

    span.classList.add("hidden");
    input.classList.remove("hidden");
    saveBtn.classList.remove("hidden");
    e.target.classList.add("hidden");
  }

  if (action === "save") {
    const input = li.querySelector('[data-action="edit-input"]');
    const span = li.querySelector("span");
    const editBtn = li.querySelector('[data-action="edit"]');

    todos[index].text = input.value;

    renderTodos();
  }
});
/* Initial Render */
renderTodos();

/* ============================================================
   QUICK LINKS WITH LOCAL STORAGE
   ============================================================ */

const linksForm = document.getElementById("links-form");
const linksLabel = document.getElementById("links-label");
const linksUrl = document.getElementById("links-url");
const linksGrid = document.getElementById("links-grid");

let links = JSON.parse(localStorage.getItem("quickLinks")) || [];

/* Render Links */
function renderLinks() {
  linksGrid.innerHTML = "";

  links.forEach((link, index) => {
    const card = document.createElement("div");

    card.className =
      "flex items-center gap-3 bg-slate-900 px-4 py-3 rounded-2xl w-fit";

    card.innerHTML = `
  <a
    href="${link.url}"
    target="_blank"
    class="text-indigo-400 hover:text-indigo-300 font-medium"
  >
    ${link.label}
  </a>

  <button
    class="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-lg text-white text-sm"
    data-index="${index}"
  >
    Delete
  </button>
`;

    linksGrid.appendChild(card);
  });

  localStorage.setItem("quickLinks", JSON.stringify(links));
}

/* Add Link */
linksForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const label = linksLabel.value.trim();
  const url = linksUrl.value.trim();

  if (!label || !url) return;

  links.push({
    label,
    url,
  });

  renderLinks();

  linksLabel.value = "";
  linksUrl.value = "";
});

/* Delete Link */
linksGrid.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const index = e.target.dataset.index;

    links.splice(index, 1);

    renderLinks();
  }
});

/* Initial Render */
renderLinks();

/* ============================================================
   LIGHT / DARK MODE
   ============================================================ */

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  if (theme === "light") {
    document.body.classList.remove("bg-slate-950");
    document.body.classList.add("bg-slate-100");

    themeToggle.textContent = "☀️ Light Mode";
  } else {
    document.body.classList.remove("bg-slate-100");
    document.body.classList.add("bg-slate-950");

    themeToggle.textContent = "🌙 Dark Mode";
  }

  localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme") || "dark";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current =
    localStorage.getItem("theme") || "dark";

  if (current === "dark") {
    applyTheme("light");
  } else {
    applyTheme("dark");
  }
});

/* ============================================================
   CUSTOM USERNAME
   ============================================================ */

const usernameInput =
  document.getElementById("username-input");

const savedName =
  localStorage.getItem("username") || "";

usernameInput.value = savedName;

usernameInput.addEventListener("input", () => {
  localStorage.setItem(
    "username",
    usernameInput.value
  );

  updateGreeting();
});