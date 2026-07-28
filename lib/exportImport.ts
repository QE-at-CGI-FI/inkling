import { Cadence, Invoicing, INVOICING_OPTIONS, Todo, TodoInfo } from "./types";

const CADENCES: Cadence[] = ["month", "quarter", "year"];

interface ExportPayload {
  version: 1;
  exportedAt: string;
  todos: Todo[];
}

export function serializeTodos(todos: Todo[]): string {
  const payload: ExportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    todos,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedTodos(raw: string): { todos: Todo[]; skipped: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { todos?: unknown }).todos)
      ? (parsed as { todos: unknown[] }).todos
      : null;

  if (!list) {
    throw new Error("Expected a todo list — either an array, or an inkling export file with a \"todos\" array.");
  }

  const todos: Todo[] = [];
  let skipped = 0;
  for (const item of list) {
    const todo = coerceTodo(item);
    if (todo) todos.push(todo);
    else skipped++;
  }
  return { todos, skipped };
}

function coerceTodo(item: unknown): Todo | null {
  if (!item || typeof item !== "object") return null;
  const t = item as Record<string, unknown>;
  if (typeof t.id !== "string" || typeof t.text !== "string" || !t.text.trim()) return null;

  const status = t.status === "closed" ? "closed" : "open";
  const recurrence = CADENCES.includes(t.recurrence as Cadence) ? (t.recurrence as Cadence) : null;
  const tags = Array.isArray(t.tags)
    ? t.tags.filter((x): x is string => typeof x === "string")
    : [];
  const now = new Date().toISOString();
  const rawInfo = t.info && typeof t.info === "object" ? (t.info as Record<string, unknown>) : {};
  const info: TodoInfo = {
    clientName: typeof rawInfo.clientName === "string" ? rawInfo.clientName : null,
    invoicing: INVOICING_OPTIONS.includes(rawInfo.invoicing as Invoicing)
      ? (rawInfo.invoicing as Invoicing)
      : "none",
  };

  return {
    id: t.id,
    seriesId: typeof t.seriesId === "string" ? t.seriesId : t.id,
    text: t.text.trim(),
    tags,
    status,
    createdAt: typeof t.createdAt === "string" ? t.createdAt : now,
    closedAt: status === "closed" ? (typeof t.closedAt === "string" ? t.closedAt : now) : null,
    recurrence,
    info,
    starred: t.starred === true,
  };
}
