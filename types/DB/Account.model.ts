import { Profile } from "./Profile.model";
import { BaseModel } from "./BaseModel.model";
export interface Account extends BaseModel {
  id?: string;
  username?: string;
  password?: string;
  role?: string;
  email?: string;
  profile?: Profile;
}
