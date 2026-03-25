import { Todo, Priority } from '../types';

/**
 * Convert todos to Markdown format
 */
export function exportToMarkdown(todos: Todo[]): string {
  if (todos.length === 0) {
    return '# Todo List\n\nNo todos to export.';
  }

  const completedTodos = todos.filter((t) => t.isCompleted);
  const incompleteTodos = todos.filter((t) => !t.isCompleted);

  let markdown = '# Todo List\n';
  markdown += `\n*Exported on ${new Date().toLocaleString()}*\n\n`;

  if (incompleteTodos.length > 0) {
    markdown += '## Tasks\n\n';
    markdown += incompleteTodos.map((todo) => todoToMarkdown(todo)).join('\n');
  }

  if (completedTodos.length > 0 && incompleteTodos.length > 0) {
    markdown += '\n';
  }

  if (completedTodos.length > 0) {
    markdown += '\n## Completed\n\n';
    markdown += completedTodos.map((todo) => todoToMarkdown(todo)).join('\n');
  }

  return markdown;
}

function todoToMarkdown(todo: Todo): string {
  const checkbox = todo.isCompleted ? '- [x]' : '- [ ]';
  const priorityEmoji = priorityToEmoji(todo.priority);

  let line = `${checkbox} ${priorityEmoji} **${escapeMarkdown(todo.title)}**`;

  if (todo.description) {
    line += `\n  ${escapeMarkdown(todo.description)}`;
  }

  // Add metadata as comment
  const dateStr = new Date(todo.createdAt).toLocaleDateString();
  line += ` ${dateStr}`;

  return line;
}

function priorityToEmoji(priority: Priority): string {
  switch (priority) {
    case Priority.HIGH:
      return '🔴';
    case Priority.MEDIUM:
      return '🟡';
    case Priority.LOW:
      return '🟢';
    default:
      return '⚪';
  }
}

function escapeMarkdown(text: string): string {
  return text.replace(/([*_`~\\[\]{}()#+|!])/g, '\\$1');
}
