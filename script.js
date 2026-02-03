const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const itemsLeft = document.getElementById('items-left');
const clearAllBtn = document.getElementById('clear-all');
const dateDisplay = document.getElementById('date-display');

document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    updateDate();
});
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo(e);
});
clearAllBtn.addEventListener('click', clearAllTodos);

function updateDate() {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const today = new Date();
    dateDisplay.innerText = today.toLocaleDateString('en-US', options);
}

function addTodo(event) {
    if (event) event.preventDefault();

    const todoText = todoInput.value.trim();
    if (todoText === "") return;

    const todo = {
        id: Date.now(),
        text: todoText,
        completed: false
    };

    renderTodo(todo);
    saveLocalTodo(todo);

    todoInput.value = "";
    updateCount();
}

function renderTodo(todo) {
    const todoItem = document.createElement('li');
    todoItem.classList.add('todo-item');
    if (todo.completed) todoItem.classList.add('completed');
    todoItem.setAttribute('data-id', todo.id);

    const contentDiv = document.createElement('div');
    contentDiv.classList.add('todo-content');
    contentDiv.addEventListener('click', () => toggleComplete(todo.id, todoItem));

    const checkCircle = document.createElement('div');
    checkCircle.classList.add('check-circle');
    checkCircle.innerHTML = '<i class="fas fa-check"></i>';

    const textSpan = document.createElement('span');
    textSpan.innerText = todo.text;

    contentDiv.appendChild(checkCircle);
    contentDiv.appendChild(textSpan);

    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.classList.add('delete-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTodo(todo.id, todoItem);
    });

    todoItem.appendChild(contentDiv);
    todoItem.appendChild(deleteBtn);

    todoList.insertBefore(todoItem, todoList.firstChild);
}

function toggleComplete(id, itemElement) {
    itemElement.classList.toggle('completed');

    let todos = getLocalTodos();
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    localStorage.setItem('todos', JSON.stringify(todos));
    updateCount();
}

function deleteTodo(id, itemElement) {
    itemElement.classList.add('fall');

    itemElement.addEventListener('transitionend', () => {
        itemElement.remove();
        updateCount();
    });

    let todos = getLocalTodos();
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem('todos', JSON.stringify(todos));
}

function clearAllTodos() {
    if (!confirm("Are you sure you want to clear all tasks?")) return;

    localStorage.removeItem('todos');
    const items = todoList.querySelectorAll('.todo-item');
    items.forEach(item => {
        item.classList.add('fall');
        item.addEventListener('transitionend', () => item.remove());
    });
    setTimeout(updateCount, 500);
}

function updateCount() {
    const todos = getLocalTodos();
    const activeCount = todos.filter(t => !t.completed).length;
    itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

function getLocalTodos() {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    return todos;
}

function saveLocalTodo(todo) {
    let todos = getLocalTodos();
    todos.push(todo);
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
    let todos = getLocalTodos();
    todos.forEach(todo => renderTodo(todo));
    updateCount();
}
