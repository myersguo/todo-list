import React from 'react';
import { useTodoStore } from '../services/storage';
import { SortOption } from '../types';

export const FilterBar: React.FC = () => {
  const { filter, setFilter } = useTodoStore();

  return (
    <div className="filter-bar">
      <label className="filter-bar__toggle">
        <input
          type="checkbox"
          checked={filter.showCompleted}
          onChange={(e) => setFilter({ showCompleted: e.target.checked })}
        />
        Show Completed
      </label>

      <select
        value={filter.sortBy}
        onChange={(e) => setFilter({ sortBy: e.target.value as SortOption })}
        className="filter-bar__sort"
      >
        <option value="createdAt">Sort by Date</option>
        <option value="priority">Sort by Priority</option>
      </select>
    </div>
  );
};
