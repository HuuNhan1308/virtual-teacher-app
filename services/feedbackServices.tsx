import httpRequest from "@/lib/httpRequest";
import useAuthStore from "@/store/AuthStore";
import { ApiResponse } from "@/types/ApiResponse.model";

export const getFeedBack = async (conversationId: string): Promise<ApiResponse<any>> => {
  try {
    const token = useAuthStore.getState().token;
    
    const response: ApiResponse<any> = await httpRequest.get(
        `/feedback/getFeedback/${conversationId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response?.data;
  } catch (error) {
    console.error("Error getting feedback:", error);
    throw new Error("Failed to get feedback");
  }
};


