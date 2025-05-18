import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export const getHobbies = async () => {
  try {
    const response = await httpRequest.get("/settings/getHobbies") as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting hobbies:", error);
    throw new Error("Failed to get hobbies");
  }
};

export const getGoals = async () => {
  try {
    const response = await httpRequest.get("/settings/getGoals") as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting goals:", error);
    throw new Error("Failed to get goals");
  }
};

export const getAISettings = async () => {
  try {
    const response = await httpRequest.get("/settings/getAISettings") as ApiResponse<any>;
    return { key: response.data?.aiKey };
  } catch (error) {
    console.error("Error getting OpenAI key:", error);
    throw new Error("Failed to get OpenAI key");
  }
};

export const getAssessmentLevelUpPrompt = async () => {
  try {
    const response = await httpRequest.get("/settings/getAssessmentLevelUpPrompt") as ApiResponse<any>;
    return response.data;
  } catch (error) {
    console.error("Error getting assessment level up prompt:", error);
    throw new Error("Failed to get assessment level up prompt");
  }
}

