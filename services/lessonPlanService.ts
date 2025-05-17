import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import { LessonPlan } from "@/types/DB/LessonPlan.model";
import useAuthStore from "@/store/AuthStore";

export const getRoadmapByLevel = async (level: string): Promise<ApiResponse<LessonPlan[]>> => {
  const { token } = useAuthStore.getState();
  try {
    const response = (await httpRequest.get(
      `/lesson/getRoadmapByLevel/${level}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )) as ApiResponse<LessonPlan[]>;

    return response;
  } catch (error) {
    console.error("Error getting roadmap by level:", error);
    throw new Error("Failed to get roadmap by level");
  }
};

export const getLessonById = async (lessonId: string): Promise<ApiResponse<LessonPlan>> => {
  const { token } = useAuthStore.getState();
  try {
    const response = (await httpRequest.get(`/lesson/getLessonDetailById/${lessonId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })) as ApiResponse<LessonPlan>;

    return response;
  } catch (error) { 
    console.error("Error getting lesson by id:", error);
    throw new Error("Failed to get lesson by id");
  }
};

export const isLastLessonInLevel = async (conversationId: string): Promise<any> => {
  const { token } = useAuthStore.getState();
  try {
    const response = (await httpRequest.get(`/lesson/isLastLessonInLevel/${conversationId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })) as any;
    
    return response?.data;
  } catch (error) {
    console.error("Error getting final test:", error);
    throw new Error("Failed to get final test");
  }
};