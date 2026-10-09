export type TodoKind = "TODO" | "FIXME" | "HACK" | "NOTE";

export interface TodoItem {
  kind: TodoKind;
  text: string;
  file: string;
  line: number;
  column: number;
  priority: number;
}

const PRIORITY: Record<TodoKind, number> = {
  FIXME: 0,
  HACK: 1,
  TODO: 2,
  NOTE: 3,
};

export const TODO_PATTERN =
  /(?:\/\/|#|\/\*|\*)\s*(TODO|FIXME|HACK|NOTE)\s*:?\s*(.*)/i;

export function parseTodoLine(
  line: string,
  file: string,
  lineNumber: number
): TodoItem | null {
  const match = line.match(TODO_PATTERN);
  if (!match) return null;

  const kind = match[1].toUpperCase() as TodoKind;
  const text = match[2].trim();
  const column = line.indexOf(match[1]);

  return {
    kind,
    text: text || "(no description)",
    file,
    line: lineNumber,
    column: column >= 0 ? column : 0,
    priority: PRIORITY[kind] ?? 99,
  };
}

export function sortTodos(todos: TodoItem[]): TodoItem[] {
  return [...todos].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (a.file !== b.file) return a.file.localeCompare(b.file);
    return a.line - b.line;
  });
}

export function scanContent(
  content: string,
  file: string
): TodoItem[] {
  const lines = content.split(/\r?\n/);
  const todos: TodoItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    const item = parseTodoLine(lines[i], file, i + 1);
    if (item) todos.push(item);
  }

  return sortTodos(todos);
}
