// Love for random selection
const lovey = ['💞', '🌟', '💟', '💛', '🖤', '💌', '💝', '❤️', '🩵', '🤍', '❤️', '🩷', '💗', '💖', '🧡', '💚', '💙', '💜', '✨', '💫', '🤎'];

// Get DOM elements
const taskInput = document.getElementById('taskInput');
const taskTime = document.getElementById('taskTime');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const taskCount = document.getElementById('taskCount');
const clearCompleted = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const dateTimeDisplay = document.getElementById('dateTime');

// State
let todos = [];
let currentFilter = 'all';

// Initialize app
init();

function init() {
    loadTodos();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    setInterval(checkOverdueTasks, 60000); // Check every minute
    renderTodos();
    attachEventListeners();
}

function attachEventListeners() {
    addBtn.addEventListener('click', addTodo);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    clearCompleted.addEventListener('click', clearCompletedTasks);
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentFilter = e.target.dataset.filter;
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderTodos();
        });
    });
}

function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    dateTimeDisplay.textContent = now.toLocaleDateString('id-ID', options);
}

function addTodo() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        time: taskTime.value || null,
        love: getRandomLove(),
        createdAt: new Date().toISOString()
    };

    todos.push(todo);
    saveTodos();
    renderTodos();
    
    // Clear inputs
    taskInput.value = '';
    taskTime.value = '';
    taskInput.focus();

    // Add animation feedback
    addBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        addBtn.style.transform = '';
    }, 100);
}

function getRandomLove() {
    return lovey[Math.floor(Math.random() * lovey.length)];
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

function clearCompletedTasks() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

function renderTodos() {
    // Filter todos
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    // Clear list
    todoList.innerHTML = '';

    // Show empty state
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">💗</div>
                <p>No tasks in here..</p>
            </div>
        `;
    } else {
        // Render todos
        filteredTodos.forEach(todo => {
            const li = createTodoElement(todo);
            todoList.appendChild(li);
        });
    }

    // Update count
    const activeCount = todos.filter(t => !t.completed).length;
    taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
}

function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const loveIcon = document.createElement('span');
    loveIcon.className = 'love-icon';
    loveIcon.textContent = todo.love;

    const content = document.createElement('div');
    content.className = 'todo-content';

    const text = document.createElement('div');
    text.className = 'todo-text';
    text.textContent = todo.text;

    content.appendChild(text);

    // Add time if exists
    if (todo.time) {
        const timeDiv = document.createElement('div');
        timeDiv.className = 'todo-time';
        
        const taskDate = new Date(todo.time);
        const now = new Date();
        const timeString = formatDateTime(taskDate);
        
        // Check if overdue or upcoming
        const hoursDiff = (taskDate - now) / (1000 * 60 * 60);
        
        if (taskDate < now && !todo.completed) {
            timeDiv.classList.add('overdue');
            timeDiv.innerHTML = `⚠️ ${timeString} (Overdue!)`;
        } else if (hoursDiff < 24 && hoursDiff > 0 && !todo.completed) {
            timeDiv.classList.add('upcoming');
            timeDiv.innerHTML = `⏰ ${timeString} (Soon!)`;
        } else {
            timeDiv.innerHTML = `🕐 ${timeString}`;
        }
        
        content.appendChild(timeDiv);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(loveIcon);
    li.appendChild(content);
    li.appendChild(deleteBtn);

    return li;
}

function formatDateTime(date) {
    const options = {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('id-ID', options);
}

function checkOverdueTasks() {
    // Re-render to update overdue status
    renderTodos();
}

function saveTodos() {
    localStorage.setItem('zooTodos', JSON.stringify(todos));
}

function loadTodos() {
    const saved = localStorage.getItem('zooTodos');
    if (saved) {
        todos = JSON.parse(saved);
    }
}

// Add some fun console messages
console.log('%c🦁 Welcome to Zoo To-Do List! 🐼', 'font-size: 20px; color: #667eea; font-weight: bold;');
console.log('%cManage your tasks like a zoo keeper! 🦒', 'font-size: 14px; color: #764ba2;');
