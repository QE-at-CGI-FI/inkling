"use client";

import { useState } from "react";
import { Repeat } from "lucide-react";
import { useInklingStore } from "@/lib/store";
import { CADENCE_LABEL, CADENCE_ORDER, Cadence } from "@/lib/types";

export function QuickAdd() {
  const addTodo = useInklingStore((s) => s.addTodo);
  const [value, setValue] = useState("");
  const [recurrence, setRecurrence] = useState<Cadence | null>(null);
  const [showCadence, setShowCadence] = useState(false);

  function submit() {
    const text = value.trim();
    if (!text) return;
    addTodo(text, recurrence);
    setValue("");
    setRecurrence(null);
    setShowCadence(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="What's on your mind? Try #tag to sort it later…"
          className="flex-1 border-2 border-ink bg-paper px-4 py-3 text-base placeholder:text-ink/40 outline-none focus:border-red"
        />
        <button
          type="button"
          onClick={() => setShowCadence((v) => !v)}
          aria-pressed={showCadence || !!recurrence}
          title="Make this recurring"
          className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center border-2 transition-colors ${
            recurrence
              ? "border-red bg-red text-paper"
              : "border-ink text-ink hover:bg-paper-dim"
          }`}
        >
          <Repeat size={18} />
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim()}
          className="h-[52px] shrink-0 bg-ink px-5 text-base font-medium text-paper transition-opacity disabled:opacity-30 hover:opacity-90"
        >
          Add
        </button>
      </div>

      {showCadence && (
        <div className="flex items-center gap-2 inkling-pop">
          <span className="text-xs uppercase tracking-wide text-ink/50">Repeats</span>
          {CADENCE_ORDER.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setRecurrence((r) => (r === c ? null : c))}
              className={`border px-3 py-1 text-sm transition-colors ${
                recurrence === c
                  ? "border-red bg-red text-paper"
                  : "border-ink/30 text-ink/70 hover:border-ink"
              }`}
            >
              {CADENCE_LABEL[c]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
