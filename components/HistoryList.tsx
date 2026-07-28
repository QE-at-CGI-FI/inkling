"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Todo } from "@/lib/types";
import { TodoItem } from "./TodoItem";

export function HistoryList({ todos, allTags }: { todos: Todo[]; allTags: string[] }) {
  const [open, setOpen] = useState(false);

  const sorted = [...todos].sort(
    (a, b) => new Date(b.closedAt ?? 0).getTime() - new Date(a.closedAt ?? 0).getTime()
  );

  return (
    <div className="mt-8 border-t border-ink/15 pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm text-ink/50 hover:text-ink"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        History ({sorted.length})
      </button>

      {open && (
        <ul className="mt-3 flex flex-col gap-1.5 inkling-pop">
          {sorted.map((todo) => (
            <TodoItem key={todo.id} todo={todo} allTags={allTags} />
          ))}
        </ul>
      )}
    </div>
  );
}
