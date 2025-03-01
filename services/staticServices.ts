import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export const getOpenAiKey = async () => {
  try {
    const response = await httpRequest.get("/static/getOpenAIKey") as ApiResponse<string>;
    return response.data;
  } catch (error) {
    console.error("Error getting OpenAI key:", error);
    throw error;
  }
};
