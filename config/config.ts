import dotenv from "dotenv";
dotenv.config({ path: ".env" });

export const backendConfig = {
    backendUrl: process.env.BACKEND_URL,
}   