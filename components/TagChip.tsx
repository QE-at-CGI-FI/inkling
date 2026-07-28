import { CLIENT_TAG } from "@/lib/tags";

export function TagChip({
  tag,
  active,
  onClick,
  size = "sm",
}: {
  tag: string;
  active?: boolean;
  onClick?: () => void;
  size?: "sm" | "xs";
}) {
  const Comp = onClick ? "button" : "span";
  const isClient = tag === CLIENT_TAG;

  let tone = "border-ink/25 text-ink/60 hover:border-ink/60";
  if (active) tone = "border-red bg-red text-paper";
  else if (isClient) tone = "border-red/50 bg-paper-dim text-red hover:border-red";

  return (
    <Comp
      onClick={onClick}
      type={onClick ? "button" : undefined}
      title={isClient ? "Invoicable client work" : undefined}
      className={`inline-flex items-center border transition-colors ${
        size === "xs" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs"
      } ${tone} ${onClick ? "cursor-pointer" : ""}`}
    >
      #{tag}
    </Comp>
  );
}
