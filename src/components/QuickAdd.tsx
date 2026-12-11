import React, { useState, KeyboardEvent } from 'react';
import {
  useTodoStore,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
} from '../services/storage';
import { Priority } from '../types';

export const QuickAdd: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [isExpanded, setIsExpanded] = useState(false);
  const { addTodo } = useTodoStore();

  const handleSubmit = () => {
    if (!title.trim()) return;
    addTodo(title.trim(), description.trim() || undefined, priority);
    setIsExpanded(false);
    setTitle('');
    setDescription('');
    setPriority(Priority.MEDIUM);
  };

  const handleCancel = () => {
    setIsExpanded(false);
    setTitle('');
    setDescription('');
    setPriority(Priority.MEDIUM);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <div className="quick-add">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onFocus={() => setIsExpanded(true)}
        onKeyDown={handleKeyDown}
        maxLength={MAX_TITLE_LENGTH}
        placeholder="Add a new todo..."
        className="quick-add__input"
      />

      {isExpanded && (
        <div className="quick-add__expanded">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_DESCRIPTION_LENGTH}
            placeholder="Description (optional)"
            rows={2}
            className="quick-add__description"
          />

          <div className="quick-add__actions">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="quick-add__priority"
            >
              <option value={Priority.LOW}>Low</option>
              <option value={Priority.MEDIUM}>Medium</option>
              <option value={Priority.HIGH}>High</option>
            </select>

            <div className="quick-add__buttons">
              <button
                onClick={handleCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!title.trim()}
                className="btn btn-primary"
              >
                Add Todo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
