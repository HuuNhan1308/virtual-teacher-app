import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";
import { ConversationScript } from "@/types";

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

export const getConversationScriptAsPrompt = async (conversationId: string): Promise<ApiResponse<{firstPrompt: string, secondPrompt: string}>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.get(`/conversation/getConversationScript/${conversationId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }) as ApiResponse<{firstPrompt: string, secondPrompt: string}>;

    return response;
  } catch (error) {
    console.error("Error getting conversation script:", error);
    throw new Error("Failed to get conversation script");
  }
}

export const getConversationById = async (conversationId: string): Promise<ApiResponse<ConversationScript>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.get(`/conversation/getConversation/${conversationId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }) as ApiResponse<ConversationScript>;

    return response;
  } catch (error) {
    console.error("Error getting conversation:", error);
    throw new Error("Failed to get conversation");
  }
}

export const getRolePlayConversationScript = async (
  conversationId: string,
  sentenceStructures: string
): Promise<ApiResponse<string>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.post(
      `/conversation/getRolePlayConversationScript`,
      {
        conversationId,
        sentenceStructures,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as ApiResponse<string>;

    return response;
  } catch (error) {
    console.error("Error getting role play conversation script:", error);
    throw new Error("Failed to get role play conversation script");
  }
}

export const updateConversation = async (
  conversationId: string,
  updateData: {
    currentStep?: number;
    sentenceStructures?: string;
    raw_response?: string[];
    progress?: number;
  }
): Promise<ApiResponse<ConversationScript>> => {
  // Check that at least one property is provided
  if (Object.keys(updateData).length === 0) {
    throw new Error("At least one of currentStep, sentenceStructures, or progress must be provided");
  }

  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.put(
      `/conversation/updateConversation`,
      {
        conversationId,
        ...updateData
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as ApiResponse<ConversationScript>;

    return response;
  } catch (error) {
    console.error("Error updating conversation:", error);
    throw new Error("Failed to update conversation");
  }
}

