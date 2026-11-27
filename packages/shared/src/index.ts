export type ProviderId = "ollama" | "anthropic" | "openai";

export type TaskStatus = "draft" | "planned" | "awaiting_approval" | "running" | "completed" | "failed" | "blocked";

export type Evidence = {
  kind: "test" | "lint" | "typecheck" | "build" | "manual_review";
  command?: string;
  output: string;
  passed: boolean;
  recordedAt: string;
};
