import { VirtualTeacher } from "./VirtualTeacher.model";
import { BaseModel } from "./BaseModel.model";
export interface Profile extends BaseModel {
  id?: string;
  accountId?: string;
  virtualTeacherId?: string;
  fullName?: string;
  age?: string;
  isMale?: boolean;
  level?: string;
  hobbies?: string;
  goals?: string;
  
  virtualTeacher?: VirtualTeacher;
}