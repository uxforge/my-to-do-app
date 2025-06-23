Conversation opened. 1 unread message.

Skip to content
Using Gmail with screen readers
1 of 43
(no subject)
Inbox

Charles Ogbonna <charlesogb001@gmail.com>
9:20 PM (0 minutes ago)
to me

let tasks = [];
let currentView = 'all';
let currentCategoryFilter = 'all';
let editingTaskId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    updateStats();
    renderTasks();
});

// Add task function
function addTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const category = document.getElementById('taskCategory').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;

    if (!title) {
        alert('Please enter a task title');
        return;
    }

    const task = {
        id: Date.now(),
        title,
        description,
        category,
        priority,
        dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };

    if (editingTaskId) {
        const index = tasks.findIndex(t => t.id === editingTaskId);
        if (index !== -1) {
            tasks[index] = { ...task, id: editingTaskId };
        }
        editingTaskId = null;
        document.querySelector('.btn').textContent = 'Add Task';
    } else {
        tasks.push(task);
    }

    saveTasks();
    clearForm();
    updateStats();
    renderTasks();
}

// Clear form
function clearForm() {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('taskCategory').value = 'general';
    document.getElementById('taskPriority').value = 'low';
    document.getElementById('taskDueDate').value = '';
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        updateStats();
        renderTasks();
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value = task.dueDate;
        
        editingTaskId = id;
        document.querySelector('.btn').textContent = 'Update Task';
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        updateStats();
        renderTasks();
    }
}

// Set view
function setView(view) {
    currentView = view;
    document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderTasks();
}

// Filter by category
function filterByCategory(category) {
    currentCategoryFilter = category;
    document.querySelectorAll('.filter-tag').forEach(tag => tag.classList.remove('active'));
    event.target.classList.add('active');
    renderTasks();
}

// Search tasks
function searchTasks() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    renderTasks(query);
}

// Get filtered tasks
function getFilteredTasks(searchQuery = '') {
    let filtered = tasks;

    // Filter by search query
    if (searchQuery) {
        filtered = filtered.filter(task => 
            task.title.toLowerCase().includes(searchQuery) ||
            task.description.toLowerCase().includes(searchQuery)
        );
    }

    // Filter by category
    if (currentCategoryFilter !== 'all') {
        filtered = filtered.filter(task => task.category === currentCategoryFilter);
    }

    // Filter by view
    const today = new Date().toISOString().split('T')[0];
    
    switch (currentView) {
        case 'active':
            return filtered.filter(task => !task.completed);
        case 'completed':
            return filtered.filter(task => task.completed);
        case 'today':
            return filtered.filter(task => task.dueDate === today);
        case 'overdue':
            return filtered.filter(task => 
                !task.completed && task.dueDate && task.dueDate < today
            );
        default:
            return filtered;
    }
}

// Render tasks
function renderTasks(searchQuery = '') {
    const taskList = document.getElementById('taskList');
    const filteredTasks = getFilteredTasks(searchQuery);

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>Try adjusting your filters or search query.</p>
            </div>
        `;
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => {
        const isOverdue = !task.completed && task.dueDate && task.dueDate < new Date().toISOString().split('T')[0];
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''} fade-in">
                <div class="task-header">
                    <div>
                        <div class="task-title">${task.title}</div>
                        ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                    </div>
                </div>
                <div class="task-meta">
                    <span class="task-badge priority-${task.priority}">${task.priority}</span>
                    <span class="category-badge">${task.category}</span>
                    ${task.dueDate ? `<span class="due-date ${isOverdue ? 'priority-high' : ''}">${formatDate(task.dueDate)}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" onclick="toggleTask(${task.id})">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="action-btn edit-btn" onclick="editTask(${task.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const today = new Date().toISOString().split('T')[0];
    const overdue = tasks.filter(t => 
        !t.completed && t.dueDate && t.dueDate < today
    ).length;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('overdueTasks').textContent = overdue;

    // Update progress bar
    const progress = total > 0 ? (completed / total) * 100 : 0;
    document.getElementById('progressFill').style.width = progress + '%';
}

// Save tasks to localStorage
function saveTasks() {
    try {
        localStorage.setItem('modernTodoTasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('Failed to save tasks:', error);
    }
}

// Load tasks from localStorage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem('modernTodoTasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        } else {
            tasks = [];
        }
    } catch (error) {
        console.error('Failed to load tasks:', error);
        tasks = [];
    }
}

// Add some sample tasks for demonstration
function addSampleTasks() {
    const sampleTasks = [
        {
            id: 1,
            title: "Complete project documentation",
            description: "Write comprehensive documentation for the new feature",
            category: "work",
            priority: "high",
            dueDate: "2025-06-25",
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            title: "Buy groceries",
            description: "Milk, bread, eggs, and vegetables",
            category: "shopping",
            priority: "medium",
            dueDate: "2025-06-21",
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            title: "Morning workout",
            description: "30 minutes cardio and strength training",
            category: "health",
            priority: "low",
            dueDate: "2025-06-20",
            completed: true,
            createdAt: new Date().toISOString()
        }
    ];
    
    tasks.push(...sampleTasks);
    saveTasks();
    updateStats();
    renderTasks();
}

// Add sample tasks on load for demonstration (only if no existing tasks)
setTimeout(() => {
    if (tasks.length === 0) {
        // Only add sample tasks if it's the first time using the app
        const hasUsedApp = localStorage.getItem('modernTodoAppUsed');
        if (!hasUsedApp) {
            addSampleTasks();
            localStorage.setItem('modernTodoAppUsed', 'true');
        }
    }
}, 500);

// Professional features for real application

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// Export tasks to JSON file
function exportTasks() {
    try {
        const dataStr = JSON.stringify(tasks, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `todo-tasks-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
        showNotification('Tasks exported successfully!');
    } catch (error) {
        showNotification('Failed to export tasks', 'error');
        console.error('Export error:', error);
    }
}

// Import tasks from JSON file
function importTasks(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedTasks = JSON.parse(e.target.result);
            if (Array.isArray(importedTasks)) {
                // Validate task structure
                const validTasks = importedTasks.filter(task => 
                    task.title && typeof task.title === 'string'
                );
                
                if (validTasks.length > 0) {
                    if (confirm(`Import ${validTasks.length} tasks? This will add to your existing tasks.`)) {
                        // Ensure unique IDs
                        validTasks.forEach(task => {
                            task.id = Date.now() + Math.random();
                        });
                        
                        tasks.push(...validTasks);
                        saveTasks();
                        updateStats();
                        renderTasks();
                        showNotification(`Imported ${validTasks.length} tasks successfully!`);
                    }
                } else {
                    showNotification('No valid tasks found in file', 'warning');
                }
            } else {
                showNotification('Invalid file format', 'error');
            }
        } catch (error) {
            showNotification('Failed to parse file', 'error');
            console.error('Import error:', error);
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
}

// Clear all tasks
function clearAllTasks() {
    if (tasks.length === 0) {
        showNotification('No tasks to clear', 'warning');
        return;
    }

    if (confirm('Are you sure you want to delete ALL tasks? This action cannot be undone.')) {
        tasks = [];
        saveTasks();
        updateStats();
        renderTasks();
        showNotification('All tasks cleared', 'warning');
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + Enter to add task
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
    
    // Escape to clear form/cancel edit
    if (e.key === 'Escape') {
        if (editingTaskId) {
            editingTaskId = null;
            document.querySelector('.btn').textContent = 'Add Task';
            clearForm();
            showNotification('Edit cancelled');
        }
    }
});

// Auto-save on page unload
window.addEventListener('beforeunload', function() {
    saveTasks();
});

// Add focus to title input for better UX
document.getElementById('taskTitle').focus();
