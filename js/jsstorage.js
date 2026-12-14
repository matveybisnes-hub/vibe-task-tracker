const STORAGE_KEY = 'vibe_task_tracker_tasks_v1';

// Загружаем список задач из localStorage
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Ошибка чтения задач из localStorage:', error);
    return [];
  }
}

// Сохраняем список задач в localStorage
export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Ошибка сохранения задач в localStorage:', error);
  }
}

// Экранируем спецсимволы, чтобы введённый текст не сломал HTML
export function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}