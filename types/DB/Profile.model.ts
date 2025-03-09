import { VirtualTeacher } from "./VirtualTeacher.model";

export interface Profile {
  id?: string;
  accountId?: string;
  virtualTeacherId?: string;
  fullName?: string;
  age?: string;
  isMale?: boolean;
  level?: string;
  hobbies?: string;
  goals?: string;
  createAt?: Date;
  updateAt?: Date;
  deleteAt?: Date;

  virtualTeacher?: VirtualTeacher;
}