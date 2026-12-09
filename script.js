
// Getting HTML elements

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const prioritySelect = document.getElementById("prioritySelect");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyState = document.getElementById("emptyState");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

// Loading saved tasks from localStorage

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";

// Save tasks in browser storage

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Format date

function formatDate(date) {
    const dateObject = new Date(date + "T12:00:00");

    return dateObject.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Get today's date

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Add new task

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        text: text,
        date: dueDate.value,
        priority: prioritySelect.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();
    prioritySelect.value = "medium";

    renderTasks();

});

// Display tasks

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    else if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(function(task) {

        // Create task list item

        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        // Left section

        const left = document.createElement("div");
        left.className = "task-left";

        // Checkbox

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            saveTasks();
            renderTasks();

        });

        // Task information

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("p");
        title.className = "task-title";
        title.textContent = task.text;

        const meta = document.createElement("div");
        meta.className = "task-meta";

        // Priority label

        const priority = document.createElement("span");
        priority.className = "task-priority " + task.priority;

        priority.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1) + " Priority";

        meta.appendChild(priority);

        // Due date

        if (task.date) {

            const dateLabel = document.createElement("span");

            dateLabel.textContent = "Due: " + formatDate(task.date);

            if (task.date < getToday() && !task.completed) {
                dateLabel.classList.add("overdue");
                dateLabel.textContent += " (Overdue)";
            }

            meta.appendChild(dateLabel);

        }

        info.appendChild(title);
        info.appendChild(meta);

        left.appendChild(checkbox);
        left.appendChild(info);

        // Delete button

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "×";
        deleteBtn.title = "Delete task";

        deleteBtn.addEventListener("click", function() {

            tasks = tasks.filter(t => t.id !== task.id);

            saveTasks();
            renderTasks();

        });

        // Add elements to task item

        li.appendChild(left);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);

    });

    // Update task count

    const remaining = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;

    taskCount.textContent =
        remaining + (remaining === 1 ? " task left" : " tasks left") +
        " | " + completed + " completed";

    // Show empty message when required

    emptyState.hidden = filteredTasks.length !== 0;

    if (currentFilter === "active" && filteredTasks.length === 0) {
        emptyState.textContent = "No active tasks. Great job!";
    }

    else if (currentFilter === "completed" && filteredTasks.length === 0) {
        emptyState.textContent = "No completed tasks yet.";
    }

    else {
        emptyState.textContent = "No tasks here. Add a new task to get started!";
    }

    // Disable clear button when nothing is completed

    clearCompleted.disabled = completed === 0;

}

// Filter buttons

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        renderTasks();

    });

});

// Clear completed tasks

clearCompleted.addEventListener("click", function() {

    tasks = tasks.filter(task => !task.completed);

    saveTasks();

    renderTasks();

});

// Initial display

renderTasks();
