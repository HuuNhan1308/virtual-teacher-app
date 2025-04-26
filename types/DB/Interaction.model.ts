import { BaseModel } from "./BaseModel.model";

export interface Interaction extends BaseModel {
    id?: string;
    conversationScriptId?: string;
    message: string;
    progress?: number;
    role: string;
}

export interface InteractionRequestModel {
    conversationScriptId: string;
    message: string;
    role: string; 
    progress: number;
}