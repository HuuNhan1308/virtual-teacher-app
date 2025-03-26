import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import { LessonPlan } from "@/types/LessonPlan.model";
import useAuthStore from "@/store/AuthStore";

export const getMyRoadmap = async () => {
  const { token } = useAuthStore.getState();
  try {
    const response = (await httpRequest.get("/lesson/getMyRoadmap", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })) as ApiResponse<LessonPlan[]>;
    return response;
  } catch (error) {
    console.error("Error getting my roadmap:", error);
    throw new Error("Failed to get my roadmap");
  }
};

export const getRoadmapByLevel = async (level: string) => {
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
    return response.data;
  } catch (error) {
    console.error("Error getting roadmap by level:", error);
    throw new Error("Failed to get roadmap by level");
  }
};
