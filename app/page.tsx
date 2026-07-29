"use client";

import { useMemo } from "react";
import { useInklingStore } from "@/lib/store";
import { Logo } from "@/components/Logo";
import { QuickAdd } from "@/components/QuickAdd";
import { TagFilterBar } from "@/components/TagFilterBar";
import { TodoList } from "@/components/TodoList";
import { HistoryList } from "@/components/HistoryList";
import { DataActions } from "@/components/DataActions";
import { ClientVisibilityToggle } from "@/components/ClientVisibilityToggle";

export default function Home() {
  const todos = useInklingStore((s) => s.todos);
  const filterTags = useInklingStore((s) => s.filterTags);
  const hasHydrated = useInklingStore((s) => s.hasHydrated);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    todos.forEach((t) => t.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort();
  }, [todos]);

  const matchesFilter = (tags: string[]) =>
    filterTags.length === 0 || filterTags.some((t) => tags.includes(t));

  const openTodos = todos.filter((t) => t.status === "open" && matchesFilter(t.tags));
  const closedTodos = todos.filter((t) => t.status === "closed" && matchesFilter(t.tags));
  const sortedOpenTodos = [
    ...openTodos.filter((t) => t.starred),
    ...openTodos.filter((t) => !t.starred),
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink/40">for expectations, not deadlines</span>
          <ClientVisibilityToggle />
          <DataActions />
        </div>
      </header>

      <QuickAdd />

      <TagFilterBar allTags={allTags} />

      {hasHydrated ? (
        <>
          <TodoList todos={sortedOpenTodos} allTags={allTags} />
          <HistoryList todos={closedTodos} allTags={allTags} />
        </>
      ) : (
        <div className="h-24" aria-hidden />
      )}
    </div>
  );
}
