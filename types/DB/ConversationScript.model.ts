import { BaseModel } from "./BaseModel.model";

export interface ConversationScript extends BaseModel {
    id: string;
    progress: number;
}