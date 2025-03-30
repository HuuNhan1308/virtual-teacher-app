import { BaseModel } from "./BaseModel.model";
export interface VirtualTeacher extends BaseModel {
  id: string;
  name: string;
  code: string;
  description: string;
  isMale: boolean;
  sample: string;
} 