import { loadTasks, saveTasks } from './storage.js';
import { renderTasks, setActiveFilterButton, showError } from './ui.js';

let tasks = loadTasks();
let currentFilter = 'all';

function updateTotalBadge() {
  const badgeEl = document.getElementById('total-tasks-badge');
  if (badgeEl) {
    badgeEl.textContent = `Всего задач: ${tasks.length}`;
  }
}

function syncAllViews() {
  saveTasks(tasks);
  setActiveFilterButton(currentFilter);
  renderTasks(tasks, currentFilter);
  updateTotalBadge();
}

// 1. Валидация текста задачи и создание объекта задачи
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

// 2. Быстрое добавление задачи прямо со 2-й вкладки (без смены вкладки)
function addQuickTaskFromTab(priority) {
  const quickInput = document.getElementById('quick-task-input');
  const feedbackEl = document.getElementById('quick-feedback');
  if (!quickInput || !feedbackEl) return;

  const { task, error } = validateAndCreateTask(quickInput.value, priority);
  if (error) {
    feedbackEl.textContent = `Ошибка: ${error}`;
    feedbackEl.className = 'tab-feedback is-error';
    quickInput.focus();
    return;
  }

  tasks.unshift(task);
  syncAllViews();
  quickInput.value = '';
  feedbackEl.textContent = `Добавлена задача «${task.title}» (приоритет: ${priority}).`;
  feedbackEl.className = 'tab-feedback is-ok';
}

// 3. Переключение фильтра на 3-й вкладке (без смены вкладки)
function setFilterOnCurrentTab(filterName) {
  const feedbackEl = document.getElementById('controls-feedback');
  currentFilter = filterName;
  syncAllViews();

  if (feedbackEl) {
    const labels = { all: 'Все', active: 'Активные', completed: 'Выполненные' };
    feedbackEl.textContent = `Активен фильтр: ${labels[filterName] || filterName}.`;
    feedbackEl.className = 'tab-feedback is-ok';
  }
}

// 4. Отметить или снять отметку со всех задач (без смены вкладки)
function toggleAllTasksCompleted() {
  const feedbackEl = document.getElementById('controls-feedback');
  if (tasks.length === 0) {
    if (feedbackEl) {
      feedbackEl.textContent = 'Список задач пуст — отмечать нечего.';
      feedbackEl.className = 'tab-feedback is-error';
    }
    return;
  }

  const allCompleted = tasks.every((task) => task.completed);
  tasks = tasks.map((task) => ({ ...task, completed: !allCompleted }));
  syncAllViews();

  if (feedbackEl) {
    feedbackEl.textContent = allCompleted
      ? 'Снята отметка выполнения со всех задач.'
      : 'Все задачи отмечены как выполненные.';
    feedbackEl.className = 'tab-feedback is-ok';
  }
}

// 5. Удаление всех выполненных задач
function clearCompletedTasks() {
  const beforeCount = tasks.length;
  tasks = tasks.filter((task) => !task.completed);
  syncAllViews();

  const deletedCount = beforeCount - tasks.length;
  const feedbackEl = document.getElementById('controls-feedback');
  if (feedbackEl) {
    feedbackEl.textContent = `Удалено выполненных задач: ${deletedCount}.`;
    feedbackEl.className = 'tab-feedback is-ok';
  }
}

// 6. Проверка произвольного текста функцией валидации на 4-й вкладке
function checkInputTextOnDemoTab() {
  const checkInput = document.getElementById('check-text-input');
  const feedbackEl = document.getElementById('demo-feedback');
  if (!checkInput || !feedbackEl) return;

  const { error } = validateAndCreateTask(checkInput.value, 'medium');
  if (error) {
    feedbackEl.textContent = `Проверка не пройдена: ${error}`;
    feedbackEl.className = 'tab-feedback is-error';
  } else {
    feedbackEl.textContent = `Проверка пройдена: текст «${checkInput.value.trim()}» подходит для задачи.`;
    feedbackEl.className = 'tab-feedback is-ok';
  }
}

// 7. Подсчёт задач по приоритетам на 4-й вкладке
function countTasksByPriority() {
  const feedbackEl = document.getElementById('demo-feedback');
  if (!feedbackEl) return;

  const high = tasks.filter((t) => t.priority === 'high').length;
  const medium = tasks.filter((t) => t.priority === 'medium').length;
  const low = tasks.filter((t) => t.priority === 'low').length;

  feedbackEl.textContent = `По приоритетам — высокий: ${high}, средний: ${medium}, низкий: ${low}.`;
  feedbackEl.className = 'tab-feedback is-ok';
}

// 8. Сброс фильтра на «all» на 4-й вкладке
function resetFilterToAll() {
  const feedbackEl = document.getElementById('demo-feedback');
  currentFilter = 'all';
  syncAllViews();

  if (feedbackEl) {
    feedbackEl.textContent = 'Фильтр сброшен на «Все».';
    feedbackEl.className = 'tab-feedback is-ok';
  }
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
  syncAllViews();

  inputEl.value = '';
  inputEl.focus();
}

function handleListClick(event) {
  const itemEl = event.target.closest('.task-item');
  if (!itemEl) return;

  const taskId = itemEl.dataset.id;

  if (event.target.closest('.delete-btn')) {
    tasks = tasks.filter((task) => task.id !== taskId);
    syncAllViews();
    return;
  }

  if (event.target.classList.contains('task-checkbox')) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    syncAllViews();
  }
}

function handleFilterClick(event) {
  const filterBtn = event.target.closest('.filter-btn');
  if (!filterBtn) return;

  currentFilter = filterBtn.dataset.filter;
  syncAllViews();
}

function initApp() {
  const formEl = document.getElementById('task-form');
  const listEl = document.getElementById('task-list');
  const filtersEl = document.querySelector('.filters');
  const clearBtn = document.getElementById('clear-completed');
  const tabClearBtn = document.getElementById('tab-clear-completed-btn');
  const toggleAllBtn = document.getElementById('toggle-all-btn');
  const runTextCheckBtn = document.getElementById('run-text-check-btn');
  const countPrioritiesBtn = document.getElementById('count-priorities-btn');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const inputEl = document.getElementById('task-input');

  formEl?.addEventListener('submit', handleAddTask);
  listEl?.addEventListener('click', handleListClick);
  filtersEl?.addEventListener('click', handleFilterClick);
  clearBtn?.addEventListener('click', clearCompletedTasks);
  tabClearBtn?.addEventListener('click', clearCompletedTasks);
  toggleAllBtn?.addEventListener('click', toggleAllTasksCompleted);
  runTextCheckBtn?.addEventListener('click', checkInputTextOnDemoTab);
  countPrioritiesBtn?.addEventListener('click', countTasksByPriority);
  resetFilterBtn?.addEventListener('click', resetFilterToAll);
  inputEl?.addEventListener('input', () => showError(''));

  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => addQuickTaskFromTab(btn.dataset.quickAdd));
  });

  document.querySelectorAll('[data-local-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setFilterOnCurrentTab(btn.dataset.localFilter));
  });

  syncAllViews();
}

document.addEventListener('DOMContentLoaded', initApp);