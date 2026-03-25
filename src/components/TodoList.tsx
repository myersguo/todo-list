import React from 'react';
import { useTodoStore } from '../services/storage';
import { TodoCard } from './TodoCard';

export const TodoList: React.FC = () => {
  const { getSortedTodos } = useTodoStore();
  const { recent, older } = getSortedTodos();

  return (
    <div className="todo-list">
      {recent.length === 0 && older.length === 0 ? (
        <div className="empty-state">
          <p>No todos yet. Add one above!</p>
        </div>
      ) : (
        <>
          {recent.length > 0 && (
            <>
              <div className="section-divider">Recent</div>
              {recent.map((todo) => (
                <TodoCard key={todo.id} todo={todo} />
              ))}
            </>
          )}

          {older.length > 0 && (
            <>
              <div className="section-divider">Older</div>
              {older.map((todo) => (
                <TodoCard key={todo.id} todo={todo} />
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
};
