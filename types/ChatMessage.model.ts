export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type AudioSegment = {
  text: string;
  audioUrl: string;
  lipsyncUrl: string;
};

export type Message = {
  id: number;
  text: string;
  isUser: boolean;
  translation?: string;
  progress?: number;
  rawContent?: string;

  audioSegments?: AudioSegment[];
  audioSegmentsLoaded?: boolean;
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