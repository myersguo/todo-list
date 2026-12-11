import { create } from 'zustand';
import { persist, PersistStorage, StorageValue } from 'zustand/middleware';
import { Todo, TodoFilter, TodoUpdates, Priority, OLDER_THRESHOLD_MS } from '../types';

interface TodoState {
  todos: Todo[];
  filter: TodoFilter;

  // Actions
  addTodo: (title: string, description?: string, priority?: Priority) => void;
  updateTodo: (id: string, updates: TodoUpdates) => void;
  completeTodo: (id: string) => void;
  uncompleteTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  setFilter: (filter: Partial<TodoFilter>) => void;
  getSortedTodos: () => { recent: Todo[]; older: Todo[] };
}

const STORAGE_NAME = 'todo-storage';

const chromeStorage: PersistStorage<TodoState> = {
  getItem: async (name: string): Promise<StorageValue<TodoState> | null> => {
    try {
      const result = await chrome.storage.sync.get(name);
      const data = result[name];
      if (data) {
        return { state: data.state, version: data.version };
      }
      return null;
    } catch (error) {
      console.error('Error reading from chrome storage:', error);
      return null;
    }
  },
  setItem: async (name: string, value: StorageValue<TodoState>): Promise<void> => {
    try {
      await chrome.storage.sync.set({ [name]: value });
    } catch (error) {
      console.error('Error writing to chrome storage:', error);
      throw error;
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await chrome.storage.sync.remove(name);
    } catch (error) {
      console.error('Error removing from chrome storage:', error);
      throw error;
    }
  },
};

export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 1000;

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: { showCompleted: true, sortBy: 'createdAt' },

      addTodo: (title, description, priority = Priority.MEDIUM) => {
        const trimmedTitle = title.trim();
        const trimmedDescription = description?.trim() || '';

        // Validation
        if (!trimmedTitle) {
          console.warn('Cannot add todo with empty title');
          return;
        }

        const todo: Todo = {
          id: crypto.randomUUID(),
          title: trimmedTitle.slice(0, MAX_TITLE_LENGTH),
          description: trimmedDescription.slice(0, MAX_DESCRIPTION_LENGTH) || undefined,
          createdAt: Date.now(),
          completedAt: null,
          isCompleted: false,
          priority,
        };
        set((state) => ({ todos: [todo, ...state.todos] }));
      },

      updateTodo: (id, updates) => {
        if (updates.title !== undefined && !updates.title.trim()) {
          console.warn('Cannot update todo with empty title');
          return;
        }

        set((state) => {
          let hasChanged = false;
          const nextTodos = state.todos.map((todo) => {
            if (todo.id !== id) return todo;

            const nextTitle =
              updates.title !== undefined
                ? updates.title.trim().slice(0, MAX_TITLE_LENGTH)
                : todo.title;

            const nextDescription =
              updates.description !== undefined
                ? updates.description.trim().slice(0, MAX_DESCRIPTION_LENGTH) || undefined
                : todo.description;

            const nextPriority =
              updates.priority !== undefined ? updates.priority : todo.priority;

            if (
              nextTitle === todo.title &&
              nextDescription === todo.description &&
              nextPriority === todo.priority
            ) {
              return todo;
            }

            hasChanged = true;
            return {
              ...todo,
              title: nextTitle,
              description: nextDescription,
              priority: nextPriority,
            };
          });

          return hasChanged ? { todos: nextTodos } : state;
        });
      },

      completeTodo: (id) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, isCompleted: true, completedAt: Date.now() } : t
          ),
        }));
      },

      uncompleteTodo: (id) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, isCompleted: false, completedAt: null } : t
          ),
        }));
      },

      deleteTodo: (id) => {
        set((state) => ({
          todos: state.todos.filter((t) => t.id !== id),
        }));
      },

      setFilter: (filter) => {
        set((state) => ({ filter: { ...state.filter, ...filter } }));
      },

      getSortedTodos: () => {
        const { todos, filter } = get();
        const now = Date.now();
        const threshold = now - OLDER_THRESHOLD_MS;

        let filtered = todos;
        if (!filter.showCompleted) {
          filtered = filtered.filter((t) => !t.isCompleted);
        }

        // Sort - create a copy to avoid mutating the original array
        filtered = [...filtered].sort((a, b) => {
          if (filter.sortBy === 'createdAt') return b.createdAt - a.createdAt;
          if (filter.sortBy === 'priority') {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
          }
          return 0;
        });

        const recent = filtered.filter((t) => t.createdAt > threshold);
        const older = filtered.filter((t) => t.createdAt <= threshold);

        return { recent, older };
      },
    }),
    {
      name: STORAGE_NAME,
      storage: chromeStorage,
    }
  )
);

// Track when we initiated a change to avoid syncing our own changes
// Note: This uses module-level variables which works for Chrome extensions
// since each view (popup/sidepanel) loads a fresh instance
let isLocalChange = false;
let localChangeTimeout: ReturnType<typeof setTimeout> | null = null;

/**
 * Efficiently check if two todo arrays are different by comparing
 * length and todo fields rather than full JSON serialization
 */
function hasDifferentTodos(current: Todo[], incoming: Todo[]): boolean {
  if (current.length !== incoming.length) return true;
  return current.some((todo, index) => {
    const other = incoming[index];
    if (!other) return true;
    return (
      todo.id !== other.id ||
      todo.title !== other.title ||
      todo.description !== other.description ||
      todo.priority !== other.priority ||
      todo.isCompleted !== other.isCompleted ||
      todo.completedAt !== other.completedAt ||
      todo.createdAt !== other.createdAt
    );
  });
}

/**
 * Efficiently check if two filters are different
 */
function hasDifferentFilter(current: TodoFilter, incoming: TodoFilter): boolean {
  return (
    current.showCompleted !== incoming.showCompleted ||
    current.sortBy !== incoming.sortBy
  );
}

// Listen for Chrome Storage changes to sync across multiple views
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes[STORAGE_NAME] && !isLocalChange) {
    const newValue = changes[STORAGE_NAME].newValue;
    if (newValue && newValue.state) {
      const currentState = useTodoStore.getState();
      const incomingTodos: Todo[] = newValue.state.todos || [];
      const incomingFilter: TodoFilter = newValue.state.filter || {
        showCompleted: true,
        sortBy: 'createdAt',
      };

      // Only update if the data is actually different
      if (
        hasDifferentTodos(currentState.todos, incomingTodos) ||
        hasDifferentFilter(currentState.filter, incomingFilter)
      ) {
        useTodoStore.setState({
          todos: incomingTodos,
          filter: incomingFilter,
        });
      }
    }
  }
});

// Track when store changes to mark them as local (avoid circular sync)
// This prevents the storage change listener from reacting to our own changes
useTodoStore.subscribe(() => {
  isLocalChange = true;
  if (localChangeTimeout) clearTimeout(localChangeTimeout);
  // 200ms window allows for the async storage write to complete
  localChangeTimeout = setTimeout(() => {
    isLocalChange = false;
  }, 200);
});


