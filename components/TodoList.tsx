"use client";

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useInklingStore } from "@/lib/store";
import { Todo } from "@/lib/types";
import { TodoItem } from "./TodoItem";

export function TodoList({ todos, allTags }: { todos: Todo[]; allTags: string[] }) {
  const reorderOpen = useInklingStore((s) => s.reorderOpen);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderOpen(String(active.id), String(over.id));
    }
  }

  if (todos.length === 0) {
    return (
      <p className="border border-dashed border-ink/20 px-4 py-8 text-center text-sm text-ink/40">
        Nothing open. Jot something down above.
      </p>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-1.5">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} allTags={allTags} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
