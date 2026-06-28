import { useState } from 'react';
import { todosAPI, PRIORITIES } from '../api';

function TodoForm({ onCreated }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await todosAPI.create(title.trim(), priority, dueDate);
      setTitle('');
      setDueDate('');
      setPriority('medium');
      window.location.reload();
    } catch {
      // silently fail
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <select
        className="priority-select"
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        {PRIORITIES.map((p) => (
          <option key={p.label} value={p.label}>
            {p.label}
          </option>
        ))}
      </select>
      <input
        type="date"
        className="date-input"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        title="Due date"
      />
      <button type="submit" className="btn btn-add">Add Todo</button>
    </form>
  );
}

export default TodoForm;
