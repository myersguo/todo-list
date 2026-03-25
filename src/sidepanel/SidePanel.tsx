import React from 'react';
import { useTodoStore } from '../services/storage';
import { QuickAdd } from '../components/QuickAdd';
import { FilterBar } from '../components/FilterBar';
import { TodoList } from '../components/TodoList';
import { exportToMarkdown } from '../utils/exportUtils';

export const SidePanel: React.FC = () => {
  const { todos } = useTodoStore();

  const handleExport = () => {
    const markdown = exportToMarkdown(todos);
    downloadFile(markdown, 'todo-list.md');
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Todo List</h1>
        <button onClick={handleExport} className="btn btn-secondary btn-sm" title="Export as Markdown">
          Export
        </button>
      </header>

      <QuickAdd />

      <FilterBar />

      <TodoList />
    </div>
  );
};

function downloadFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
