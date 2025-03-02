import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export const getOpenAiKey = async () => {
  try {
    const response = await httpRequest.get("/settings/getAISettings") as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting OpenAI key:", error);
    throw error;
  }
};
