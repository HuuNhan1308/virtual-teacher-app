import { BaseModel } from "./BaseModel.model";

export interface Interaction extends BaseModel {
    id?: string;
    conversationScriptId?: string;
    message: string;
    role: string;
}

export interface InteractionRequestModel {
    conversationScriptId: string;
    message: string;
    role: string;
}

export interface MultipleInteractionRequestModel {
    conversationScriptId: string;
    progress: number;
    interactions: Array<{
        message: string;
        role: string;
    }>;
}
