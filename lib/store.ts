import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Cadence, EMPTY_TODO_INFO, Invoicing, Todo } from "./types";
import { EMERGENT_TAG, extractInlineTags, mergeTags } from "./tags";

interface InklingState {
  todos: Todo[];
  filterTags: string[];
  showClientNames: boolean;
  hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;

  addTodo: (rawText: string, recurrence: Cadence | null) => void;
  closeTodo: (id: string) => void;
  reopenTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updateText: (id: string, text: string) => void;
  setTags: (id: string, tags: string[]) => void;
  setClientName: (id: string, clientName: string) => void;
  setInvoicing: (id: string, invoicing: Invoicing) => void;
  toggleStar: (id: string) => void;
  reorderOpen: (activeId: string, overId: string) => void;
  importTodos: (incoming: Todo[]) => { added: number; duplicates: number };

  toggleFilterTag: (tag: string) => void;
  filterByTagOnly: (tag: string) => void;
  clearFilters: () => void;

  toggleShowClientNames: () => void;
}

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isOpen(t: Todo) {
  return t.status === "open";
}

function isSameCalendarDay(isoA: string, isoB: string): boolean {
  return new Date(isoA).toDateString() === new Date(isoB).toDateString();
}

export const useInklingStore = create<InklingState>()(
  persist(
    (set, get) => ({
      todos: [],
      filterTags: [],
      showClientNames: false,
      hasHydrated: false,
      setHasHydrated: (v) => set({ hasHydrated: v }),

      addTodo: (rawText, recurrence) => {
        const { text, tags } = extractInlineTags(rawText);
        if (!text) return;
        const now = new Date().toISOString();
        const todo: Todo = {
          id: newId(),
          seriesId: newId(),
          text,
          tags,
          status: "open",
          createdAt: now,
          closedAt: null,
          recurrence,
          info: { ...EMPTY_TODO_INFO },
          starred: false,
        };
        set((state) => ({ todos: [todo, ...state.todos] }));
      },

      closeTodo: (id) => {
        const now = new Date().toISOString();
        const current = get().todos.find((t) => t.id === id);
        if (!current) return;

        const tags = isSameCalendarDay(current.createdAt, now)
          ? mergeTags(current.tags, [EMERGENT_TAG])
          : current.tags;
        const closed: Todo = { ...current, status: "closed", closedAt: now, tags };

        if (current.recurrence) {
          const reborn: Todo = {
            id: newId(),
            seriesId: current.seriesId,
            text: current.text,
            tags: current.tags,
            status: "open",
            createdAt: now,
            closedAt: null,
            recurrence: current.recurrence,
            info: { ...current.info },
            starred: current.starred,
          };
          set((state) => ({
            todos: [reborn, ...state.todos.map((t) => (t.id === id ? closed : t))],
          }));
        } else {
          set((state) => ({
            todos: state.todos.map((t) => (t.id === id ? closed : t)),
          }));
        }
      },

      reopenTodo: (id) => {
        set((state) => {
          const target = state.todos.find((t) => t.id === id);
          if (!target) return state;
          const reopened: Todo = { ...target, status: "open", closedAt: null };
          const rest = state.todos.filter((t) => t.id !== id);
          return { todos: [reopened, ...rest] };
        });
      },

      deleteTodo: (id) => {
        set((state) => ({ todos: state.todos.filter((t) => t.id !== id) }));
      },

      updateText: (id, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        set((state) => ({
          todos: state.todos.map((t) => (t.id === id ? { ...t, text: trimmed } : t)),
        }));
      },

      setTags: (id, tags) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, tags: mergeTags(tags) } : t
          ),
        }));
      },

      setClientName: (id, clientName) => {
        const trimmed = clientName.trim();
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id
              ? { ...t, info: { ...(t.info ?? EMPTY_TODO_INFO), clientName: trimmed || null } }
              : t
          ),
        }));
      },

      setInvoicing: (id, invoicing) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, info: { ...(t.info ?? EMPTY_TODO_INFO), invoicing } } : t
          ),
        }));
      },

      toggleStar: (id) => {
        set((state) => ({
          todos: state.todos.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t)),
        }));
      },

      reorderOpen: (activeId, overId) => {
        if (activeId === overId) return;
        set((state) => {
          const open = state.todos.filter(isOpen);
          const closed = state.todos.filter((t) => !isOpen(t));
          const from = open.findIndex((t) => t.id === activeId);
          const to = open.findIndex((t) => t.id === overId);
          if (from === -1 || to === -1) return state;
          const reordered = open.slice();
          const [moved] = reordered.splice(from, 1);
          reordered.splice(to, 0, moved);
          return { todos: [...reordered, ...closed] };
        });
      },

      importTodos: (incoming) => {
        const existingIds = new Set(get().todos.map((t) => t.id));
        const additions = incoming.filter((t) => !existingIds.has(t.id));
        set((state) => ({ todos: [...additions, ...state.todos] }));
        return { added: additions.length, duplicates: incoming.length - additions.length };
      },

      toggleFilterTag: (tag) => {
        set((state) => ({
          filterTags: state.filterTags.includes(tag)
            ? state.filterTags.filter((t) => t !== tag)
            : [...state.filterTags, tag],
        }));
      },

      filterByTagOnly: (tag) => {
        set((state) => ({
          filterTags:
            state.filterTags.length === 1 && state.filterTags[0] === tag ? [] : [tag],
        }));
      },

      clearFilters: () => set({ filterTags: [] }),

      toggleShowClientNames: () =>
        set((state) => ({ showClientNames: !state.showClientNames })),
    }),
    {
      name: "inkling-store",
      version: 3,
      partialize: (state) => ({
        todos: state.todos,
        filterTags: state.filterTags,
        showClientNames: state.showClientNames,
      }),
      migrate: (persisted) => {
        const state = persisted as { todos?: Todo[]; filterTags?: string[] };
        return {
          ...state,
          todos: (state.todos ?? []).map((t) => ({
            ...t,
            info: {
              ...EMPTY_TODO_INFO,
              ...t.info,
            },
            starred: t.starred ?? false,
          })),
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
