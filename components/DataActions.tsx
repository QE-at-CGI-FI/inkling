"use client";

import { useRef } from "react";
import { Download, Upload } from "lucide-react";
import { useInklingStore } from "@/lib/store";
import { serializeTodos, parseImportedTodos } from "@/lib/exportImport";

export function DataActions() {
  const todos = useInklingStore((s) => s.todos);
  const importTodos = useInklingStore((s) => s.importTodos);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const json = serializeTodos(todos);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `inkling-export-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const raw = await file.text();
      const { todos: parsed, skipped } = parseImportedTodos(raw);
      const { added, duplicates } = importTodos(parsed);
      const parts = [`${added} todo${added === 1 ? "" : "s"} imported`];
      if (duplicates) parts.push(`${duplicates} already present`);
      if (skipped) parts.push(`${skipped} skipped (unrecognized)`);
      window.alert(parts.join(", ") + ".");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Couldn't import that file.");
    }
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={handleExport}
        title="Export as JSON"
        className="flex items-center gap-1 p-1.5 text-ink/40 hover:text-red"
      >
        <Download size={14} />
      </button>
      <button
        type="button"
        onClick={handleImportClick}
        title="Import from JSON"
        className="flex items-center gap-1 p-1.5 text-ink/40 hover:text-red"
      >
        <Upload size={14} />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
