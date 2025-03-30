import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export const createConversation = async (lessonPlanId: string) => {
  try {
    const response = (await httpRequest.post(`/conversation/create`, {
      lessonPlanId,
    })) as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw new Error("Failed to create conversation");
  }
};
