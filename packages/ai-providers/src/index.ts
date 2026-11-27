export type ModelMessage = { role: "system" | "user" | "assistant"; content: string };

export type ModelRequest = {
  model: string;
  messages: ModelMessage[];
  temperature?: number;
};

export type ModelResponse = {
  content: string;
  provider: "ollama" | "anthropic" | "openai";
  model: string;
};

export interface AiProvider {
  readonly id: ModelResponse["provider"];
  generate(request: ModelRequest): Promise<ModelResponse>;
}
