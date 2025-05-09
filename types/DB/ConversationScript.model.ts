import { BaseModel } from "./BaseModel.model";

export interface ConversationScript extends BaseModel {
    id: string;
    progress: number;
    currentStep?: number;
    sentenceStructures?: string | null;
    raw_response?: string[];
}