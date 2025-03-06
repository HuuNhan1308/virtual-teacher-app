import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import { UserDataPersona } from "@/types/User.model";

export const getAllTeachers = async () => {
  try {
    const response = await httpRequest.post("/teacher/getAllTeachers", {}) as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting teachers:", error);
    throw new Error("Failed to get teachers");
  }
};

export const getEntranceConversationPrompt = async (userData: UserDataPersona) => {
  try {
    const response = await httpRequest.post("/conversation/getEntranceConversationPrompt", userData) as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting entrance conversation prompt:", error);
    throw new Error("Failed to get entrance conversation prompt");``
  }
}; 