import React, { useState, useEffect } from 'react';
import { useTodoStore } from '../services/storage';
import { QuickAdd } from '../components/QuickAdd';
import { FilterBar } from '../components/FilterBar';
import { TodoList } from '../components/TodoList';
import { exportToMarkdown } from '../utils/exportUtils';

export const SidePanel: React.FC = () => {
  const { todos } = useTodoStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  const handleExport = () => {
    const markdown = exportToMarkdown(todos);
    downloadFile(markdown, 'todo-list.md');
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-title">
          <h1>Todo List</h1>
          <span className="current-time">{formatTime(currentTime)}</span>
        </div>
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
