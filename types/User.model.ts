import { Teacher } from "./Teacher.model";

export interface User {
    id: number;
    username: string;
    email: string;
    fullname: string;
    level: number;
}

export interface UserData {
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    level: string;
    fullname: string;
    virtualTeacherId: string | null;
}

export interface UserDataPersona {
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    fullName: string;
    virtualTeacherId: string | null;
}

