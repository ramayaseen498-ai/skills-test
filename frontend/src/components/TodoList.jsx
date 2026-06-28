import { useState, useEffect, useCallback } from 'react';
import { todosAPI, STATUSES, PRIORITIES } from '../api';

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(d);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - today) / 86400000);

  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  const formatted = d.toLocaleDateString('en-US', options);

  let label;
  if (diffDays < 0) label = 'overdue';
  else if (diffDays === 0) label = 'today';
  else label = '';

  return { formatted, label, diffDays };
}

function getPriorityColor(priority) {
  const p = PRIORITIES.find((p) => p.label === priority);
  return p ? p.color : '#f59e0b';
}

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  const fetchTodos = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await todosAPI.getAll(page);
      setTodos(data.todos);
      setPagination(data.pagination);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await todosAPI.updateStatus(id, status);
      setTodos((prev) => prev.map((t) => (t.id === id ? data : t)));
    } catch {
      // silently fail
    }
  };

  const handleDelete = async (id) => {
    try {
      await todosAPI.delete(id);
      fetchTodos(pagination.page);
    } catch {
      // silently fail
    }
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchTodos(page);
    }
  };

  if (loading) {
    return <div className="loading">Loading todos...</div>;
  }

  return (
    <div>
      {todos.length === 0 ? (
        <div className="empty">No todos yet. Create one above!</div>
      ) : (
        <div className="todo-list">
          {todos.map((todo) => {
            const due = formatDueDate(todo.due_date);
            const priorityColor = getPriorityColor(todo.priority);

            return (
              <div key={todo.id} className="todo-item">
                <div className="todo-content">
                  <span
                    className="priority-badge"
                    style={{ backgroundColor: priorityColor }}
                  >
                    {todo.priority}
                  </span>
                  <div className="todo-text">
                    <span className="todo-title">{todo.title}</span>
                    <span className="todo-author">by {todo.username}</span>
                  </div>
                  {due && (
                    <span className={`due-date ${due.label}`}>
                      {due.label === 'overdue' && '⚠ '}
                      {due.label === 'today' && '⏰ '}
                      {due.formatted}
                    </span>
                  )}
                </div>
                <div className="todo-meta">
                  <select
                    className="status-select"
                    value={todo.status}
                    style={{ backgroundColor: todo.color, color: '#fff' }}
                    onChange={(e) => handleStatusChange(todo.id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.label} value={s.label}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(todo.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => goToPage(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => goToPage(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default TodoList;
