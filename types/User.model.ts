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
    fullName: string;
    virtualTeacherId: string | null;
}


export interface UserProfile {
    username: string;
    role: string;
    email: string;
    profile: Profile;
}

export interface Profile {
    id: string;
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    level: string;
    fullName: string;
    accountId: string;
    virtualTeacherId: string;
    createdAt: string;
    updatedAt: string;
    virtualTeacher: Teacher;
}