"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Building2,
  GripVertical,
  Info,
  Receipt,
  Repeat,
  Star,
  Tag as TagIcon,
  Trash2,
  X,
  RotateCcw,
} from "lucide-react";
import { useInklingStore } from "@/lib/store";
import { CADENCE_LABEL, INVOICING_OPTIONS, Todo } from "@/lib/types";
import { CLIENT_TAG, normalizeTag } from "@/lib/tags";
import { TagChip } from "./TagChip";

export function TodoItem({ todo, allTags }: { todo: Todo; allTags: string[] }) {
  const closeTodo = useInklingStore((s) => s.closeTodo);
  const reopenTodo = useInklingStore((s) => s.reopenTodo);
  const deleteTodo = useInklingStore((s) => s.deleteTodo);
  const updateText = useInklingStore((s) => s.updateText);
  const setTags = useInklingStore((s) => s.setTags);
  const setClientName = useInklingStore((s) => s.setClientName);
  const setInvoicing = useInklingStore((s) => s.setInvoicing);
  const toggleStar = useInklingStore((s) => s.toggleStar);
  const showClientNames = useInklingStore((s) => s.showClientNames);
  const filterTags = useInklingStore((s) => s.filterTags);
  const filterByTagOnly = useInklingStore((s) => s.filterByTagOnly);

  const [editingText, setEditingText] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const [editingTags, setEditingTags] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [editingInfo, setEditingInfo] = useState(false);
  const [clientDraft, setClientDraft] = useState(todo.info?.clientName ?? "");

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: todo.id, disabled: todo.status !== "open" });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isClosed = todo.status === "closed";
  const isClientWork = todo.tags.includes(CLIENT_TAG);
  const invoicing = todo.info?.invoicing ?? "none";

  function commitText() {
    const trimmed = draft.trim();
    if (trimmed) updateText(todo.id, trimmed);
    else setDraft(todo.text);
    setEditingText(false);
  }

  function addTag() {
    const tag = normalizeTag(tagDraft);
    if (tag && !todo.tags.includes(tag)) {
      setTags(todo.id, [...todo.tags, tag]);
    }
    setTagDraft("");
  }

  function removeTag(tag: string) {
    setTags(todo.id, todo.tags.filter((t) => t !== tag));
  }

  function commitClientName() {
    setClientName(todo.id, clientDraft);
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`group border ${isClientWork ? "border-red/40 bg-paper-dim" : "border-ink/15 bg-paper"} ${
        isDragging ? "z-10 shadow-lg" : ""
      } ${isClosed ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-2 px-2 py-2.5">
        {!isClosed ? (
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="mt-1 shrink-0 cursor-grab touch-none text-ink/25 hover:text-ink active:cursor-grabbing"
            aria-label="Drag to reorder"
          >
            <GripVertical size={16} />
          </button>
        ) : (
          <span className="mt-1 w-4 shrink-0" />
        )}

        <button
          type="button"
          onClick={() => (isClosed ? reopenTodo(todo.id) : closeTodo(todo.id))}
          title={isClosed ? "Reopen" : "Close"}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            isClosed
              ? "border-ink/30 bg-ink/10"
              : "border-ink hover:border-red hover:bg-red"
          }`}
        >
          {isClosed && <span className="text-[10px] leading-none">✓</span>}
        </button>

        <button
          type="button"
          onClick={() => toggleStar(todo.id)}
          title={todo.starred ? "Unpin from top" : "Pin to top"}
          aria-pressed={todo.starred}
          className={`mt-0.5 shrink-0 ${todo.starred ? "text-red" : "text-ink/25 hover:text-ink"}`}
        >
          <Star size={16} fill={todo.starred ? "currentColor" : "none"} />
        </button>

        <div className="min-w-0 flex-1">
          {editingText ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitText}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitText();
                if (e.key === "Escape") {
                  setDraft(todo.text);
                  setEditingText(false);
                }
              }}
              className="w-full border-b border-ink bg-transparent outline-none"
            />
          ) : (
            <p
              onClick={() => !isClosed && setEditingText(true)}
              className={`break-words ${isClosed ? "line-through" : "cursor-text"}`}
            >
              {todo.text}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {todo.recurrence && (
              <span className="inline-flex items-center gap-1 border border-red/40 px-1.5 py-0.5 text-[11px] text-red">
                <Repeat size={10} /> {CADENCE_LABEL[todo.recurrence]}
              </span>
            )}
            {!editingTags &&
              todo.tags.map((tag) => (
                <TagChip
                  key={tag}
                  tag={tag}
                  size="xs"
                  active={filterTags.length === 1 && filterTags[0] === tag}
                  onClick={() => filterByTagOnly(tag)}
                />
              ))}
            {!editingInfo && todo.info?.clientName && (
              <span
                title={showClientNames ? undefined : "Client name hidden"}
                className="inline-flex items-center gap-1 border border-ink/20 px-1.5 py-0.5 text-[11px] text-ink/60"
              >
                <Building2 size={10} />{" "}
                {showClientNames ? todo.info?.clientName : "•••••"}
              </span>
            )}
            {!editingInfo && invoicing !== "none" && (
              <span className="inline-flex items-center gap-1 border border-ink/20 px-1.5 py-0.5 text-[11px] text-ink/60">
                <Receipt size={10} /> {invoicing}
              </span>
            )}
            {isClosed && todo.closedAt && (
              <span className="text-[11px] text-ink/40">
                closed {new Date(todo.closedAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {editingTags && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 inkling-pop">
              {todo.tags.map((tag) => (
                <span
                  key={tag}
                  className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] ${
                    tag === CLIENT_TAG
                      ? "border-red/50 bg-paper-dim text-red"
                      : "border-ink/25 text-ink/70"
                  }`}
                >
                  #{tag}
                  <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`}>
                    <X size={10} />
                  </button>
                </span>
              ))}
              <input
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                onBlur={addTag}
                list="inkling-known-tags"
                placeholder="add tag…"
                className="w-24 border-b border-ink/40 bg-transparent text-[11px] outline-none focus:border-red"
              />
              <datalist id="inkling-known-tags">
                {allTags.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>
          )}

          {editingInfo && (
            <div className="mt-2 flex flex-col gap-2 inkling-pop">
              <label className="flex w-full items-center gap-2 text-[11px] text-ink/50">
                <span className="shrink-0 uppercase tracking-wide">Client</span>
                <input
                  autoFocus
                  value={clientDraft}
                  onChange={(e) => setClientDraft(e.target.value)}
                  onBlur={commitClientName}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") {
                      setClientDraft(todo.info?.clientName ?? "");
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder="Client name…"
                  className="flex-1 border-b border-ink/40 bg-transparent py-0.5 text-[12px] text-ink outline-none focus:border-red"
                />
              </label>
              <div className="flex items-center gap-2 text-[11px] text-ink/50">
                <span className="shrink-0 uppercase tracking-wide">Invoicing</span>
                <div className="flex items-center gap-1.5">
                  {INVOICING_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setInvoicing(todo.id, option)}
                      className={`border px-2 py-0.5 text-[11px] transition-colors ${
                        invoicing === option
                          ? "border-red bg-red text-paper"
                          : "border-ink/30 text-ink/70 hover:border-ink"
                      }`}
                    >
                      {option === "none" ? "None" : option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          {!isClosed && (
            <button
              type="button"
              onClick={() => setEditingTags((v) => !v)}
              title="Edit tags"
              className={`p-1.5 text-ink/40 hover:text-red ${editingTags ? "text-red" : ""}`}
            >
              <TagIcon size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditingInfo((v) => !v)}
            title="Additional info"
            className={`p-1.5 text-ink/40 hover:text-red ${editingInfo ? "text-red" : ""}`}
          >
            <Info size={14} />
          </button>
          {isClosed && (
            <button
              type="button"
              onClick={() => reopenTodo(todo.id)}
              title="Reopen"
              className="p-1.5 text-ink/40 hover:text-red"
            >
              <RotateCcw size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => deleteTodo(todo.id)}
            title="Delete"
            className="p-1.5 text-ink/40 hover:text-red"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </li>
  );
}
