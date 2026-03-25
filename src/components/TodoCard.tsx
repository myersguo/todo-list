import React, { useState, useCallback } from 'react';
import { Todo } from '../types';
import { useTodoStore } from '../services/storage';
import { formatDate } from '../utils/dateUtils';

interface TodoCardProps {
  todo: Todo;
}

export const TodoCard: React.FC<TodoCardProps> = ({ todo }) => {
  const { completeTodo, uncompleteTodo, deleteTodo } = useTodoStore();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    if (todo.isCompleted) {
      uncompleteTodo(todo.id);
    } else {
      completeTodo(todo.id);
    }
  }, [todo.isCompleted, todo.id, completeTodo, uncompleteTodo]);

  const handleToggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleDelete = useCallback(() => {
    deleteTodo(todo.id);
  }, [todo.id, deleteTodo]);

  return (
    <div className={`todo-card ${todo.isCompleted ? 'completed' : ''}`}>
      <div className="todo-card__header">
        <input
          type="checkbox"
          checked={todo.isCompleted}
          onChange={handleToggle}
          className="todo-card__checkbox"
          aria-label={`Mark ${todo.title} as ${todo.isCompleted ? 'incomplete' : 'complete'}`}
        />
        <h3 className="todo-card__title" onClick={handleToggleExpand}>
          {todo.title}
        </h3>
        <span className={`priority-badge priority-${todo.priority}`}>
          {todo.priority}
        </span>
      </div>

      {todo.description && isExpanded && (
        <p className="todo-card__description">{todo.description}</p>
      )}

      <div className="todo-card__footer">
        <span className="todo-card__date">{formatDate(todo.createdAt)}</span>
        <button
          onClick={handleDelete}
          className="todo-card__delete"
          aria-label="Delete todo"
        >
          Delete
        </button>
      </div>
    </div>
  );
};
