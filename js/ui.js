import { escapeHtml } from './storage.js';

const PRIORITY_LABELS = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

// Показываем или скрываем текст ошибки под полем ввода
export function showError(message) {
  const errorEl = document.getElementById('error-message');
  if (errorEl) {
    errorEl.textContent = message;
  }
}

// Обновляем счётчик невыполненных задач
export function updateCounter(tasks) {
  const counterEl = document.getElementById('tasks-counter');
  if (!counterEl) return;
  const activeCount = tasks.filter((task) => !task.completed).length;
  counterEl.textContent = `Осталось: ${activeCount}`;
}

// Подсвечиваем активную кнопку фильтра
export function setActiveFilterButton(activeFilter) {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === activeFilter);
  });
}

// Отрисовываем список задач на странице
export function renderTasks(tasks, currentFilter) {
  const listEl = document.getElementById('task-list');
  if (!listEl) return;

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  if (filteredTasks.length === 0) {
    listEl.innerHTML = '<li class="empty-state">Задач пока нет</li>';
    updateCounter(tasks);
    return;
  }

  listEl.innerHTML = filteredTasks
    .map((task) => {
      const safeTitle = escapeHtml(task.title);
      const priorityLabel = PRIORITY_LABELS[task.priority] || 'Средний';
      const completedClass = task.completed ? 'completed' : '';
      const checkedAttr = task.completed ? 'checked' : '';

      return `
        <li class="task-item priority-${task.priority} ${completedClass}" data-id="${task.id}">
          <label class="task-left">
            <input type="checkbox" class="task-checkbox" ${checkedAttr} />
            <span class="task-text">${safeTitle}</span>
            <span class="counter">(${priorityLabel})</span>
          </label>
          <button type="button" class="delete-btn" title="Удалить задачу" aria-label="Удалить задачу">&times;</button>
        </li>
      `;
    })
    .join('');

  updateCounter(tasks);
}