"use client";

import { Eye, EyeOff } from "lucide-react";
import { useInklingStore } from "@/lib/store";

export function ClientVisibilityToggle() {
  const showClientNames = useInklingStore((s) => s.showClientNames);
  const toggleShowClientNames = useInklingStore((s) => s.toggleShowClientNames);

  return (
    <button
      type="button"
      onClick={toggleShowClientNames}
      title={showClientNames ? "Hide client names" : "Show client names"}
      aria-pressed={showClientNames}
      className={`flex items-center gap-1.5 p-1.5 text-ink/40 hover:text-red ${
        showClientNames ? "text-red" : ""
      }`}
    >
      {showClientNames ? <Eye size={14} /> : <EyeOff size={14} />}
    </button>
  );
}
