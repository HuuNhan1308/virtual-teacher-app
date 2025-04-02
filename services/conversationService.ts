import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";
export const createConversation = async (lessonPlanId: string): Promise<string> => {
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
  ) as ApiResponse<any>;

    return response.data.id;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw new Error("Failed to create conversation");
  }
};
