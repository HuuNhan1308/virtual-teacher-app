import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";
import { ConversationScript } from "@/types/DB/LessonPlan.model";

export const createConversation = async (lessonPlanId: string): Promise<ApiResponse<{conversationId: string}>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.post(`/conversation/createConversation`, {
      lessonPlanId,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  ) as ApiResponse<{conversationId: string}>;

    return response;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw new Error("Failed to create conversation");
  }
};

export const getConversationScriptAsPrompt = async (conversationId: string): Promise<ApiResponse<string>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.get(`/conversation/getConversationScript/${conversationId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }) as ApiResponse<string>;

    return response;
  } catch (error) {
    console.error("Error getting conversation script:", error);
    throw new Error("Failed to get conversation script");
  }
}