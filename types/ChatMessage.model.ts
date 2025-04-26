import { Interaction } from "./DB/Interaction.model";

export interface Message extends Interaction {
  translation?: string;
  progress?: number;
  rawContent?: string;

  audioSegmentsLoaded?: boolean;
};

export interface OpenAIResponse {
  answer: string[];
  progress: number;
  sentences_structure?: string | null;
  next_step?: boolean | null
};

export interface EvaluationMessage {
  isUser: boolean;
  text: string;
}

export interface AudioProcessingResult {
  lipSyncUrl: string;
  audioUrl: string;
  filename: string;
  part: number;
}