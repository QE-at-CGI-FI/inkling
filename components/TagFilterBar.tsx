"use client";

import { useInklingStore } from "@/lib/store";
import { TagChip } from "./TagChip";

export function TagFilterBar({ allTags }: { allTags: string[] }) {
  const filterTags = useInklingStore((s) => s.filterTags);
  const toggleFilterTag = useInklingStore((s) => s.toggleFilterTag);
  const clearFilters = useInklingStore((s) => s.clearFilters);

  if (allTags.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {allTags.map((tag) => (
        <TagChip
          key={tag}
          tag={tag}
          active={filterTags.includes(tag)}
          onClick={() => toggleFilterTag(tag)}
        />
      ))}
      {filterTags.length > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="px-2 py-0.5 text-xs text-ink/40 underline underline-offset-2 hover:text-red"
        >
          clear
        </button>
      )}
    </div>
  );
}
