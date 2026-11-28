export const queryKeys = {
  events: {
    all: ["events"] as const,
    list: ["events", "list"] as const,
    detail: (id: string) => ["events", "detail", id] as const,
  },
  people: {
    list: ["people", "list"] as const,
  },
  company: {
    detail: ["company", "detail"] as const,
  },
  dashboard: {
    summary: ["dashboard", "summary"] as const,
  },
}
