// ========================================
// 1. DOM ELEMENTS
// ========================================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const currentDate = document.getElementById("currentDate");

// ========================================
// 2. APPLICATION STATE
// ========================================

let tasks = JSON.parse(localStorage.getItem("taskflow-tasks")) || [];

let currentFilter = "all";
let searchQuery = "";

let editingTaskId = null;

// ========================================
// 3. SAVE TASKS TO LOCAL STORAGE
// ========================================

function saveTasks() {
  localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}

// ========================================
// 4. ADD NEW TASK
// ========================================

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  // Edit existing task
  if (editingTaskId !== null) {
    tasks = tasks.map(function (task) {
      if (task.id === editingTaskId) {
        return {
          ...task,
          title: title,
          description: description,
        };
      }

      return task;
    });

    editingTaskId = null;

    taskForm.querySelector("button[type='submit']").innerHTML =
      "<span>+</span> Add Task";
  } else {
    // Create new task
    const newTask = {
      id: Date.now(),
      title: title,
      description: description,
      completed: false,
      createdAt: new Date().toLocaleDateString(),
    };

    tasks.unshift(newTask);
  }

  saveTasks();

  taskForm.reset();

  renderTasks();
});

// ========================================
// 5. DISPLAY TASKS
// ========================================

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(function (task) {
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "pending" && !task.completed) ||
      (currentFilter === "completed" && task.completed);

    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery) ||
      task.description.toLowerCase().includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  if (filteredTasks.length === 0) {
    const message =
      tasks.length === 0
        ? "Add your first task and start being productive."
        : "No matching tasks found.";

    taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <h3>No tasks found!</h3>
                <p>${message}</p>
            </div>
        `;

    updateStatistics();
    return;
  }

  filteredTasks.forEach(function (task) {
    const taskCard = document.createElement("div");

    taskCard.className = "task-card";

    taskCard.innerHTML = `
            <div class="task-card-content">

                <div class="task-main">

                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                    >

                    <div class="task-details">

                        <h3 class="${task.completed ? "completed-task" : ""}">
                            ${escapeHTML(task.title)}
                        </h3>

                        <p>${escapeHTML(task.description || "No description added.")}</p>

                        <small>Created: ${task.createdAt}</small>

                    </div>

                </div>

                <div class="task-actions">

                    <button class="edit-btn" data-id="${task.id}">
                        Edit
                    </button>

                    <button class="delete-btn" data-id="${task.id}">
                        Delete
                    </button>

                </div>

            </div>
        `;

    taskList.appendChild(taskCard);
  });

  updateStatistics();
}

// ========================================
// 6. PREVENT HTML INJECTION
// ========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// ========================================
// 7. DELETE TASK
// ========================================

taskList.addEventListener("click", function (event) {
  const deleteButton = event.target.closest(".delete-btn");

  if (!deleteButton) return;

  const id = Number(deleteButton.dataset.id);

  const confirmed = confirm("Are you sure you want to delete this task?");

  if (!confirmed) return;

  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });

  if (editingTaskId === id) {
    editingTaskId = null;
    taskForm.reset();

    taskForm.querySelector("button[type='submit']").innerHTML =
      "<span>+</span> Add Task";
  }

  saveTasks();
  renderTasks();
});

// ========================================
// 8. MARK TASK AS COMPLETED
// ========================================

taskList.addEventListener("change", function (event) {
  if (!event.target.classList.contains("task-checkbox")) return;

  const id = Number(event.target.dataset.id);

  tasks = tasks.map(function (task) {
    if (task.id === id) {
      return {
        ...task,
        completed: event.target.checked,
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
});

// ========================================
// 9. EDIT TASK
// ========================================

taskList.addEventListener("click", function (event) {
  const editButton = event.target.closest(".edit-btn");

  if (!editButton) return;

  const id = Number(editButton.dataset.id);

  const task = tasks.find(function (task) {
    return task.id === id;
  });

  if (!task) return;

  taskTitle.value = task.title;
  taskDescription.value = task.description;

  editingTaskId = id;

  taskForm.querySelector("button[type='submit']").innerHTML = "Update Task";

  taskForm.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
});

// ========================================
// 10. FILTER TASKS
// ========================================

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    currentFilter = button.dataset.filter;

    renderTasks();
  });
});

// ========================================
// 11. SEARCH TASKS
// ========================================

searchInput.addEventListener("input", function () {
  searchQuery = searchInput.value.toLowerCase().trim();

  renderTasks();
});

// ========================================
// 12. UPDATE STATISTICS
// ========================================

function updateStatistics() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  const pending = total - completed;

  totalTasks.textContent = total;
  pendingTasks.textContent = pending;
  completedTasks.textContent = completed;
}

// ========================================
// 13. DISPLAY CURRENT DATE
// ========================================

currentDate.textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

// ========================================
// 14. INITIALIZE APPLICATION
// ========================================

renderTasks();
