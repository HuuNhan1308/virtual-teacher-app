import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import { Account, PagedData, VirtualTeacher } from "@/types";

// Interface for simplifying API request
interface ConversationRequestData {
  hobbies: string;
  goals: string;
  isMale: boolean;
  age: string;
  fullName: string;
  virtualTeacherId: string | undefined;
}

export const getAllTeachers = async () => {
  try {
    const response = await httpRequest.post("/teacher/getAllTeachers", {}) as ApiResponse<PagedData<VirtualTeacher>>;
    return response.data;
  } catch (error) {
    console.error("Error getting teachers:", error);
    throw new Error("Failed to get teachers");
  }
};

export const getEntranceConversationPrompt = async (account: Account): Promise<ApiResponse<string>> => {
  try {
    // Extract profile data or use defaults
    const profile = account.profile || {};
    
    // Prepare data for conversation API
    const conversationData: ConversationRequestData = {
      hobbies: profile.hobbies || '',
      goals: profile.goals || '',
      isMale: profile.isMale || false,
      age: profile.age || '',
      fullName: profile.fullName || '',
      virtualTeacherId: profile.virtualTeacherId
    };
    
    const response = await httpRequest.post("/conversation/getEntranceConversationPrompt", conversationData) as ApiResponse<string>;
    return response;
  } catch (error) {
    console.error("Error getting entrance conversation prompt:", error);
    throw new Error("Failed to get entrance conversation prompt");
  }
}; 