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

// Notes DOM elements
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const addNoteBtn = document.getElementById('addNoteBtn');
const activeNotes = document.getElementById('activeNotes');
const archivedNotes = document.getElementById('archivedNotes');
const notesCount = document.getElementById('notesCount');
const clearArchived = document.getElementById('clearArchived');
const notesTabs = document.querySelectorAll('.notes-tab');

// State
let todos = [];
let currentFilter = 'all';
let notes = [];
let currentNotesTab = 'active-notes';

// Initialize app
init();

function init() {
    loadTodos();
    loadNotes();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    setInterval(checkOverdueTasks, 60000); // Check every minute
    renderTodos();
    renderNotes();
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

    // Notes event listeners
    addNoteBtn.addEventListener('click', addNote);
    noteContent.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) addNote();
    });
    clearArchived.addEventListener('click', clearArchivedNotes);
    notesTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            currentNotesTab = e.target.dataset.tab;
            notesTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            switchNotesTab();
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

function loadNotes() {
    const saved = localStorage.getItem('loveNotes');
    if (saved) {
        notes = JSON.parse(saved);
    }
}

function saveNotes() {
    localStorage.setItem('loveNotes', JSON.stringify(notes));
}

// Notes Functions
function addNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    
    if (!title && !content) {
        noteTitle.focus();
        return;
    }

    const note = {
        id: Date.now(),
        title: title || 'Untitled Note',
        content: content,
        archived: false,
        love: getRandomLove(),
        createdAt: new Date().toISOString()
    };

    notes.push(note);
    saveNotes();
    renderNotes();
    
    // Clear inputs
    noteTitle.value = '';
    noteContent.value = '';
    noteTitle.focus();

    // Add animation feedback
    addNoteBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        addNoteBtn.style.transform = '';
    }, 100);
}

function toggleNoteArchive(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        note.archived = !note.archived;
        saveNotes();
        renderNotes();
    }
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    saveNotes();
    renderNotes();
}

function clearArchivedNotes() {
    notes = notes.filter(note => !note.archived);
    saveNotes();
    renderNotes();
}

function switchNotesTab() {
    if (currentNotesTab === 'active-notes') {
        activeNotes.classList.add('active-tab');
        archivedNotes.classList.remove('active-tab');
    } else {
        activeNotes.classList.remove('active-tab');
        archivedNotes.classList.add('active-tab');
    }
}

function renderNotes() {
    const activeNotesList = notes.filter(n => !n.archived);
    const archivedNotesList = notes.filter(n => n.archived);

    // Render active notes
    activeNotes.innerHTML = '';
    if (activeNotesList.length === 0) {
        activeNotes.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <p>No active notes yet. Start writing!</p>
            </div>
        `;
    } else {
        activeNotesList.forEach(note => {
            const noteElement = createNoteElement(note);
            activeNotes.appendChild(noteElement);
        });
    }

    // Render archived notes
    archivedNotes.innerHTML = '';
    if (archivedNotesList.length === 0) {
        archivedNotes.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📦</div>
                <p>No archived notes yet</p>
            </div>
        `;
    } else {
        archivedNotesList.forEach(note => {
            const noteElement = createNoteElement(note);
            archivedNotes.appendChild(noteElement);
        });
    }

    // Update count
    notesCount.textContent = `${activeNotesList.length} active note${activeNotesList.length !== 1 ? 's' : ''}`;
}

function createNoteElement(note) {
    const noteDiv = document.createElement('div');
    noteDiv.className = `note-item ${note.archived ? 'archived' : ''}`;
    noteDiv.dataset.id = note.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'note-checkbox';
    checkbox.checked = note.archived;
    checkbox.title = note.archived ? 'Unarchive note' : 'Archive note';
    checkbox.addEventListener('change', () => toggleNoteArchive(note.id));

    const loveIcon = document.createElement('span');
    loveIcon.className = 'note-love-icon';
    loveIcon.textContent = note.love;

    const content = document.createElement('div');
    content.className = 'note-content';

    const title = document.createElement('div');
    title.className = 'note-title';
    title.textContent = note.title;

    const text = document.createElement('div');
    text.className = 'note-text';
    text.textContent = note.content;

    const timestamp = document.createElement('div');
    timestamp.className = 'note-timestamp';
    const noteDate = new Date(note.createdAt);
    timestamp.textContent = `Created: ${formatDateTime(noteDate)}`;

    content.appendChild(title);
    if (note.content) content.appendChild(text);
    content.appendChild(timestamp);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'note-delete-btn';
    deleteBtn.textContent = '🗑️';
    deleteBtn.title = 'Delete note';
    deleteBtn.addEventListener('click', () => deleteNote(note.id));

    noteDiv.appendChild(checkbox);
    noteDiv.appendChild(loveIcon);
    noteDiv.appendChild(content);
    noteDiv.appendChild(deleteBtn);

    return noteDiv;
}

// Add some fun console messages
console.log('%c🦁 Welcome to Zoo To-Do List! 🐼', 'font-size: 20px; color: #667eea; font-weight: bold;');
console.log('%cManage your tasks like a zoo keeper! 🦒', 'font-size: 14px; color: #764ba2;');
console.log('%c📝 Now with Notes feature! ✨', 'font-size: 14px; color: #ff006e;');
