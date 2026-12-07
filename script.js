const STORAGE_KEY = "study-mission-lite-tasks";
const EVENT_STORAGE_KEY = "study-mission-lite-events";
const THEME_STORAGE_KEY = "study-mission-lite-theme";
const BACKGROUND_STORAGE_KEY = "study-mission-lite-background";
const ACCENT_STORAGE_KEY = "study-mission-lite-accent";
const BACKGROUND_DESIGNS = ["plain", "gradient", "dots", "grid"];
const ACCENT_COLORS = ["red", "orange", "yellow", "green", "blue", "purple", "pink"];

const taskForm = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name");
const taskDueDateInput = document.querySelector("#task-due-date");
const taskCount = document.querySelector("#task-count");
const taskList = document.querySelector("#task-list");
const storageMessage = document.querySelector("#storage-message");
const themeToggle = document.querySelector("#theme-toggle");
const themeMessage = document.querySelector("#theme-message");
const backgroundDesign = document.querySelector("#background-design");
const backgroundMessage = document.querySelector("#background-message");
const accentColor = document.querySelector("#accent-color");
const accentMessage = document.querySelector("#accent-message");
const studyGroupForm = document.querySelector("#study-group-form");
const studyGroupCodeInput = document.querySelector("#study-group-code");
const studyGroupMessage = document.querySelector("#study-group-message");
const taskReminder = document.querySelector("#task-reminder");
const taskReminderName = document.querySelector("#task-reminder-name");
const taskReminderDue = document.querySelector("#task-reminder-due");
const calendarMonth = document.querySelector("#calendar-month");
const calendarGrid = document.querySelector("#calendar-grid");
const calendarPrevious = document.querySelector("#calendar-previous");
const calendarNext = document.querySelector("#calendar-next");
const eventForm = document.querySelector("#event-form");
const eventNameInput = document.querySelector("#event-name");
const eventDateInput = document.querySelector("#event-date");
const eventStorageMessage = document.querySelector("#event-storage-message");
const eventList = document.querySelector("#event-list");

let tasks = loadTasks();
let events = loadEvents();
let currentTheme = loadTheme();
let currentBackground = loadBackground();
let currentAccent = loadAccent();
let calendarDate = new Date();

applyTheme(currentTheme);
applyBackground(currentBackground);
applyAccent(currentAccent);

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (!savedTasks) return [];

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) throw new Error("Saved tasks are not a list.");

    return parsedTasks.filter(
      (task) =>
        task &&
        typeof task.id === "string" &&
        typeof task.name === "string" &&
        typeof task.dueDate === "string" &&
        typeof task.completed === "boolean",
    );
  } catch (error) {
    console.error("Could not load saved study tasks.", error);
    storageMessage.textContent = "saved tasks could not be loaded from this device.";
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    storageMessage.textContent = "";
  } catch (error) {
    console.error("Could not save study tasks on this device.", error);
    storageMessage.textContent = "your changes could not be saved on this device.";
  }
}

function loadEvents() {
  try {
    const savedEvents = localStorage.getItem(EVENT_STORAGE_KEY);
    if (!savedEvents) return [];

    const parsedEvents = JSON.parse(savedEvents);
    if (!Array.isArray(parsedEvents)) throw new Error("Saved events are not a list.");

    return parsedEvents.filter(
      (event) =>
        event &&
        typeof event.id === "string" &&
        typeof event.name === "string" &&
        typeof event.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(event.date),
    );
  } catch (error) {
    console.error("Could not load saved calendar events.", error);
    eventStorageMessage.textContent = "saved events could not be loaded from this device.";
    return [];
  }
}

function saveEvents() {
  try {
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(events));
    eventStorageMessage.textContent = "";
  } catch (error) {
    console.error("Could not save calendar events on this device.", error);
    eventStorageMessage.textContent = "your events could not be saved on this device.";
  }
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Could not load the saved theme.", error);
    themeMessage.textContent = "theme preference could not be loaded from this device.";
    return "light";
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = `switch to ${theme === "light" ? "dark" : "light"} mode`;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
}

function loadBackground() {
  try {
    const savedBackground = localStorage.getItem(BACKGROUND_STORAGE_KEY);
    return BACKGROUND_DESIGNS.includes(savedBackground) ? savedBackground : "plain";
  } catch (error) {
    console.error("Could not load the saved background design.", error);
    backgroundMessage.textContent = "background preference could not be loaded from this device.";
    return "plain";
  }
}

function applyBackground(background) {
  document.documentElement.dataset.background = background;
  backgroundDesign.value = background;
}

function loadAccent() {
  try {
    const savedAccent = localStorage.getItem(ACCENT_STORAGE_KEY);
    return ACCENT_COLORS.includes(savedAccent) ? savedAccent : "purple";
  } catch (error) {
    console.error("Could not load the saved pastel color.", error);
    accentMessage.textContent = "color preference could not be loaded from this device.";
    return "purple";
  }
}

function applyAccent(accent) {
  document.documentElement.dataset.accent = accent;
  accentColor.value = accent;
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDueDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).toLowerCase();
}

function renderTaskReminder() {
  const nextTask = tasks
    .filter((task) => !task.completed && task.dueDate)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];

  if (!nextTask) {
    taskReminder.hidden = true;
    return;
  }

  const today = getLocalDateString();
  taskReminder.hidden = false;
  taskReminderName.textContent = nextTask.name.toLowerCase();
  if (nextTask.dueDate < today) {
    taskReminderDue.textContent = `overdue - due ${formatDueDate(nextTask.dueDate)}`;
  } else if (nextTask.dueDate === today) {
    taskReminderDue.textContent = "due today";
  } else {
    taskReminderDue.textContent = `due ${formatDueDate(nextTask.dueDate)}`;
  }
}

function renderTasks() {
  const sortedTasks = [...tasks].sort((first, second) => {
    if (!first.dueDate) return second.dueDate ? 1 : 0;
    if (!second.dueDate) return -1;
    return first.dueDate.localeCompare(second.dueDate);
  });
  const taskGroups = new Map();
  const completedCount = tasks.filter((task) => task.completed).length;

  taskCount.textContent = `${completedCount} of ${tasks.length} done`;
  taskList.replaceChildren();

  for (const task of sortedTasks) {
    const groupKey = task.dueDate || "no-due-date";
    if (!taskGroups.has(groupKey)) taskGroups.set(groupKey, []);
    taskGroups.get(groupKey).push(task);
  }

  let sectionNumber = 0;
  for (const [dueDate, groupTasks] of taskGroups) {
    const section = document.createElement("li");
    section.className = "date-section";

    const heading = document.createElement("h2");
    heading.className = "date-heading";
    heading.id = `due-date-section-${sectionNumber++}`;
    heading.textContent = dueDate === "no-due-date" ? "no due date" : formatDueDate(dueDate);

    const groupList = document.createElement("ul");
    groupList.className = "date-task-list";
    groupList.setAttribute("aria-labelledby", heading.id);

    for (const task of groupTasks) {
      const item = document.createElement("li");
      item.className = "task-item";
      if (task.completed) item.classList.add("is-complete");
      if (task.dueDate && task.dueDate < getLocalDateString()) {
        item.classList.add("is-overdue");
      }

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", `mark ${task.name.toLowerCase()} as done`);
      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        saveTasks();
        renderTasks();
      });

      const name = document.createElement("span");
      name.className = "task-name";
      name.textContent = task.name.toLowerCase();

      item.append(checkbox, name);
      groupList.append(item);
    }

    section.append(heading, groupList);
    taskList.append(section);
  }

  renderTaskReminder();
}

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const monthStart = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const eventsByDate = new Map();

  calendarMonth.textContent = monthStart.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  calendarGrid.replaceChildren();

  for (const event of events) {
    if (!eventsByDate.has(event.date)) eventsByDate.set(event.date, []);
    eventsByDate.get(event.date).push(event);
  }

  for (const weekday of ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]) {
    const heading = document.createElement("span");
    heading.className = "calendar-weekday";
    heading.setAttribute("aria-hidden", "true");
    heading.textContent = weekday;
    calendarGrid.append(heading);
  }

  for (let blankDay = 0; blankDay < monthStart.getDay(); blankDay += 1) {
    const spacer = document.createElement("span");
    spacer.className = "calendar-day-spacer";
    spacer.setAttribute("aria-hidden", "true");
    calendarGrid.append(spacer);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dateString = getLocalDateString(date);
    const dayEvents = eventsByDate.get(dateString) || [];
    const accessibleEvents = dayEvents.map((event) => event.name).join(", ");
    const dayButton = document.createElement("button");
    dayButton.className = "calendar-day";
    dayButton.type = "button";
    dayButton.setAttribute(
      "aria-label",
      `${date.toLocaleDateString(undefined, { dateStyle: "full" })}${accessibleEvents ? `, events: ${accessibleEvents}` : ""}`,
    );

    if (dateString === getLocalDateString()) dayButton.classList.add("is-today");
    if (dateString === eventDateInput.value) dayButton.classList.add("is-selected");

    const dayNumber = document.createElement("span");
    dayNumber.className = "calendar-day-number";
    dayNumber.textContent = String(day);
    dayButton.append(dayNumber);

    for (const event of dayEvents) {
      const eventLabel = document.createElement("span");
      eventLabel.className = "calendar-event-label";
      eventLabel.setAttribute("aria-hidden", "true");
      eventLabel.textContent = event.name;
      dayButton.append(eventLabel);
    }

    dayButton.addEventListener("click", () => {
      eventDateInput.value = dateString;
      renderCalendar();
      eventNameInput.focus();
    });
    calendarGrid.append(dayButton);
  }

  eventList.replaceChildren();
  const sortedEvents = [...events].sort((first, second) => first.date.localeCompare(second.date));
  if (!sortedEvents.length) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "event-list-empty";
    emptyMessage.textContent = "no saved events.";
    eventList.append(emptyMessage);
    return;
  }

  for (const savedEvent of sortedEvents) {
    const item = document.createElement("li");
    item.className = "event-list-item";

    const description = document.createElement("span");
    description.className = "event-list-description";
    description.textContent = `${savedEvent.name} - ${formatDueDate(savedEvent.date)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "event-delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "delete";
    deleteButton.setAttribute("aria-label", `delete ${savedEvent.name}`);
    deleteButton.addEventListener("click", () => {
      events = events.filter((itemEvent) => itemEvent.id !== savedEvent.id);
      saveEvents();
      renderCalendar();
    });

    item.append(description, deleteButton);
    eventList.append(item);
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  if (!name) return;

  tasks.push({
    id: crypto.randomUUID(),
    name,
    dueDate: taskDueDateInput.value,
    completed: false,
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskNameInput.focus();
});

calendarPrevious.addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderCalendar();
});

calendarNext.addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderCalendar();
});

eventForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = eventNameInput.value.trim();
  const date = eventDateInput.value;
  if (!name || !date) return;

  events.push({ id: crypto.randomUUID(), name, date });
  saveEvents();
  calendarDate = new Date(`${date}T00:00:00`);
  eventNameInput.value = "";
  eventDateInput.value = date;
  renderCalendar();
  eventNameInput.focus();
});

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(currentTheme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    themeMessage.textContent = "";
  } catch (error) {
    console.error("Could not save the theme preference on this device.", error);
    themeMessage.textContent = "theme preference could not be saved on this device.";
  }
});

backgroundDesign.addEventListener("change", () => {
  currentBackground = backgroundDesign.value;
  if (!BACKGROUND_DESIGNS.includes(currentBackground)) return;

  applyBackground(currentBackground);
  try {
    localStorage.setItem(BACKGROUND_STORAGE_KEY, currentBackground);
    backgroundMessage.textContent = "";
  } catch (error) {
    console.error("Could not save the background preference on this device.", error);
    backgroundMessage.textContent = "background preference could not be saved on this device.";
  }
});

accentColor.addEventListener("change", () => {
  currentAccent = accentColor.value;
  if (!ACCENT_COLORS.includes(currentAccent)) return;

  applyAccent(currentAccent);
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, currentAccent);
    accentMessage.textContent = "";
  } catch (error) {
    console.error("Could not save the pastel color on this device.", error);
    accentMessage.textContent = "color preference could not be saved on this device.";
  }
});

studyGroupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!studyGroupCodeInput.value.trim()) return;

  studyGroupMessage.textContent = "you have joined the study group on this device.";
  studyGroupCodeInput.value = "";
});

eventDateInput.value = getLocalDateString();
renderCalendar();
renderTasks();
