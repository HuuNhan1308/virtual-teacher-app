export * from './ChatMessage.model';
export * from './ApiResponse.model';
export * from './Auth.model';
export * from './User.model';
export * from './Teacher.model';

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
};

export type OpenAIResponse = {
  answer: string;
  progress: number;
  translation: string;
};
