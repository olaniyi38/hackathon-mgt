export const queryKeys = {
  events: {
    all: ["events"] as const,
    list: ["events", "list"] as const,
    detail: (id: string) => ["events", "detail", id] as const,
  },
  applications: {
    list: (eventId: string) => ["applications", "list", eventId] as const,
  },
  teams: {
    list: (eventId: string) => ["teams", "list", eventId] as const,
  },
  submissions: {
    list: (eventId: string) => ["submissions", "list", eventId] as const,
  },
  judging: {
    assignments: (eventId: string) => ["judging", "assignments", eventId] as const,
    scores: (eventId: string) => ["judging", "scores", eventId] as const,
    mine: (judgeId: string) => ["judging", "mine", judgeId] as const,
    myAssignment: (assignmentId: string) => ["judging", "myAssignment", assignmentId] as const,
  },
  people: {
    list: ["people", "list"] as const,
  },
  company: {
    detail: ["company", "detail"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    summary: ["dashboard", "summary"] as const,
    organizer: ["dashboard", "organizer"] as const,
  },
}
