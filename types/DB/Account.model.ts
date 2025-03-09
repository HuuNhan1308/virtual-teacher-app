import { Profile } from "./Profile.model";
export interface Account {
  id?: string;
  username?: string;
  password?: string;
  role?: string;
  email?: string;
  createAt?: Date;
  updateAt?: Date;
  deleteAt?: Date;
  
  profile?: Profile;
}
