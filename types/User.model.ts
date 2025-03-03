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
    teacher: Teacher | null;
}

export interface UserDataPersona {
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    level: string;
    fullname: string;
    teacherId: string | null;
}

