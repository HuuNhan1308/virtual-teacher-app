import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export const getInteractions = async (conversationId: string) => {
  try {
    const response = (await httpRequest.get(
      `/interaction/getInteractions/${conversationId}`
    )) as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting interactions:", error);
    throw new Error("Failed to get interactions");
  }
};
