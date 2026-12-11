import React, { useState, useCallback, useEffect, useRef, KeyboardEvent } from 'react';
import { Todo, Priority } from '../types';
import {
  useTodoStore,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
} from '../services/storage';
import { formatDate } from '../utils/dateUtils';

interface TodoCardProps {
  todo: Todo;
}

export const TodoCard: React.FC<TodoCardProps> = ({ todo }) => {
  const { completeTodo, uncompleteTodo, updateTodo, deleteTodo } = useTodoStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      const input = titleInputRef.current;
      input.focus();
      const length = input.value.length;
      input.setSelectionRange(length, length);
    }
  }, [isEditing]);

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

  const handleStartEdit = useCallback(() => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setEditPriority(todo.priority);
    setIsEditing(true);
  }, [todo.title, todo.description, todo.priority]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setEditPriority(todo.priority);
  }, [todo.title, todo.description, todo.priority]);

  const handleSaveEdit = useCallback(() => {
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;

    updateTodo(todo.id, {
      title: trimmedTitle,
      description: editDescription,
      priority: editPriority,
    });

    if (editDescription.trim()) {
      setIsExpanded(true);
    }
    setIsEditing(false);
  }, [todo.id, editTitle, editDescription, editPriority, updateTodo]);

  const handleTitleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSaveEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCancelEdit();
      }
    },
    [handleSaveEdit, handleCancelEdit]
  );

  const handleDescriptionKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSaveEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCancelEdit();
      }
    },
    [handleSaveEdit, handleCancelEdit]
  );

  const handlePriorityKeyDown = useCallback(
    (e: KeyboardEvent<HTMLSelectElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCancelEdit();
      }
    },
    [handleCancelEdit]
  );

  const handleDelete = useCallback(() => {
    deleteTodo(todo.id);
  }, [todo.id, deleteTodo]);

  if (isEditing) {
    return (
      <div className={`todo-card editing ${todo.isCompleted ? 'completed' : ''}`}>
        <div className="todo-card__edit-form">
          <input
            ref={titleInputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="Todo title..."
            className="todo-card__edit-title"
            aria-label="Edit todo title"
          />

          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            onKeyDown={handleDescriptionKeyDown}
            maxLength={MAX_DESCRIPTION_LENGTH}
            placeholder="Description (optional)"
            rows={3}
            className="todo-card__edit-description"
            aria-label="Edit todo description"
          />

          <div className="todo-card__edit-actions">
            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value as Priority)}
              onKeyDown={handlePriorityKeyDown}
              className="todo-card__edit-priority"
              aria-label="Edit todo priority"
            >
              <option value={Priority.LOW}>Low</option>
              <option value={Priority.MEDIUM}>Medium</option>
              <option value={Priority.HIGH}>High</option>
            </select>

            <div className="todo-card__edit-buttons">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={!editTitle.trim()}
                className="btn btn-primary btn-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
        <h3
          className="todo-card__title"
          onClick={handleToggleExpand}
          onDoubleClick={handleStartEdit}
          title={
            todo.description
              ? 'Click to toggle description, double-click to edit'
              : 'Double-click to edit'
          }
        >
          {todo.title}
        </h3>
        <span
          className={`priority-badge priority-${todo.priority}`}
          onDoubleClick={handleStartEdit}
          title="Double-click to edit"
        >
          {todo.priority}
        </span>
      </div>

      {todo.description && isExpanded && (
        <p
          className="todo-card__description"
          onDoubleClick={handleStartEdit}
          title="Double-click to edit"
        >
          {todo.description}
        </p>
      )}

      <div className="todo-card__footer">
        <span className="todo-card__date">{formatDate(todo.createdAt)}</span>
        <div className="todo-card__actions">
          <button
            type="button"
            onClick={handleStartEdit}
            className="todo-card__edit"
            aria-label="Edit todo"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="todo-card__delete"
            aria-label="Delete todo"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
