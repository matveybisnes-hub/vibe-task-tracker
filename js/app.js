import { loadTasks, saveTasks } from './storage.js';
import { renderTasks, setActiveFilterButton, showError } from './ui.js';

let tasks = loadTasks();
let currentFilter = 'all';

// Проверяем ввод пользователя и создаём задачу или возвращаем текст ошибки
function validateAndCreateTask(rawTitle, priority) {
  const trimmed = rawTitle.trim();

  if (!trimmed) {
    return { error: 'Введите название задачи — поле не может быть пустым.' };
  }

  if (trimmed.length < 3) {
    return { error: 'Название задачи должно быть не короче 3 символов.' };
  }

  return {
    task: {
      id: Date.now().toString(),
      title: trimmed,
      priority,
      completed: false,
    },
  };
}

function handleAddTask(event) {
  event.preventDefault();
  const inputEl = document.getElementById('task-input');
  const priorityEl = document.getElementById('priority-select');
  if (!inputEl || !priorityEl) return;

  const { task, error } = validateAndCreateTask(inputEl.value, priorityEl.value);
  if (error) {
    showError(error);
    inputEl.focus();
    return;
  }

  showError('');
  tasks.unshift(task);
  saveTasks(tasks);
  renderTasks(tasks, currentFilter);

  inputEl.value = '';
  inputEl.focus();
}

function handleListClick(event) {
  const itemEl = event.target.closest('.task-item');
  if (!itemEl) return;

  const taskId = itemEl.dataset.id;

  // Удаление задачи по крестику
  if (event.target.closest('.delete-btn')) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks(tasks);
    renderTasks(tasks, currentFilter);
    return;
  }

  // Переключение статуса «выполнено / активно»
  if (event.target.classList.contains('task-checkbox')) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks(tasks);
    renderTasks(tasks, currentFilter);
  }
}

function handleFilterClick(event) {
  const filterBtn = event.target.closest('.filter-btn');
  if (!filterBtn) return;

  currentFilter = filterBtn.dataset.filter;
  setActiveFilterButton(currentFilter);
  renderTasks(tasks, currentFilter);
}

function handleClearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks(tasks);
  renderTasks(tasks, currentFilter);
}

function initApp() {
  const formEl = document.getElementById('task-form');
  const listEl = document.getElementById('task-list');
  const filtersEl = document.querySelector('.filters');
  const clearBtn = document.getElementById('clear-completed');
  const inputEl = document.getElementById('task-input');

  formEl?.addEventListener('submit', handleAddTask);
  listEl?.addEventListener('click', handleListClick);
  filtersEl?.addEventListener('click', handleFilterClick);
  clearBtn?.addEventListener('click', handleClearCompleted);
  inputEl?.addEventListener('input', () => showError(''));

  renderTasks(tasks, currentFilter);
}

document.addEventListener('DOMContentLoaded', initApp);