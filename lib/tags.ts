const HASHTAG_RE = /(^|\s)#([a-zA-Z0-9][\w-]*)/g;

/** Reserved tag flagging invoicable client work — gets a permanent highlight in the UI. */
export const CLIENT_TAG = "client";

/** Auto-applied when a todo is closed the same calendar day it was added. */
export const EMERGENT_TAG = "emergent";

/**
 * Pulls #hashtags out of a raw one-line entry so tags can emerge from how
 * someone naturally phrases a todo, without requiring a separate step.
 */
export function extractInlineTags(raw: string): { text: string; tags: string[] } {
  const tags = new Set<string>();
  let match: RegExpExecArray | null;
  HASHTAG_RE.lastIndex = 0;
  while ((match = HASHTAG_RE.exec(raw))) {
    tags.add(normalizeTag(match[2]));
  }
  const text = raw.replace(HASHTAG_RE, " ").replace(/\s+/g, " ").trim();
  return { text, tags: Array.from(tags) };
}

export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/^#/, "");
}

export function mergeTags(...groups: string[][]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const group of groups) {
    for (const tag of group) {
      const normalized = normalizeTag(tag);
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        merged.push(normalized);
      }
    }
  }
  return merged;
}
