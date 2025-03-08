export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type Message = {
  id: number;
  text: string;
  isUser: boolean;
  translation?: string;
  progress?: number;
  rawContent?: string;
};

export type OpenAIResponse = {
  answer: string;
  progress: number;
  translation: string;
};

export interface EvaluationMessage {
  isUser: boolean;
  text: string;
}