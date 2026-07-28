export type Cadence = "month" | "quarter" | "year";

export type TodoStatus = "open" | "closed";

export type Invoicing = "none" | "EXT" | "DEL";

export const INVOICING_OPTIONS: Invoicing[] = ["none", "EXT", "DEL"];

/** Extra detail kept off the one-line card, opened separately from tag editing. */
export interface TodoInfo {
  clientName: string | null;
  invoicing: Invoicing;
}

export const EMPTY_TODO_INFO: TodoInfo = { clientName: null, invoicing: "none" };

export interface Todo {
  id: string;
  /** Groups a recurring todo's instances together across close/reopen cycles. */
  seriesId: string;
  text: string;
  tags: string[];
  status: TodoStatus;
  createdAt: string;
  closedAt: string | null;
  /** null = one-time todo. Set = recurring, reborn with this cadence when closed. */
  recurrence: Cadence | null;
  info: TodoInfo;
  /** Pinned to the top of the open list, ahead of manual drag order. */
  starred: boolean;
}

export const CADENCE_LABEL: Record<Cadence, string> = {
  month: "Monthly",
  quarter: "Quarterly",
  year: "Yearly",
};

export const CADENCE_ORDER: Cadence[] = ["month", "quarter", "year"];
