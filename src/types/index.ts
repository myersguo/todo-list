export interface Todo {
  id: string;
  title: string;
  description?: string;
  createdAt: number;
  completedAt: number | null;
  isCompleted: boolean;
  priority: Priority;
}

export interface TodoUpdates {
  title?: string;
  description?: string;
  priority?: Priority;
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export type SortOption = 'createdAt' | 'priority' | 'completed';

export interface TodoFilter {
  showCompleted: boolean;
  sortBy: SortOption;
}

export const OLDER_THRESHOLD_DAYS = 30;
export const OLDER_THRESHOLD_MS = OLDER_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;

export interface StorageSchema {
  todos: Todo[];
  filter: TodoFilter;
  settings: UserSettings;
}

export interface UserSettings {
  defaultView: 'popup' | 'sidepanel';
  theme: 'light' | 'dark' | 'system';
}
