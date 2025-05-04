import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";
import { Interaction, InteractionRequestModel } from "@/types";

export const addInteraction = async (interactionRequestModel: InteractionRequestModel[]): Promise<ApiResponse<any>> => {
  try {
    const token = useAuthStore.getState().token;

    console.log("[addInteraction] interactionRequestModel", interactionRequestModel);
    const response = await httpRequest.post(
      `/interaction/addInteraction`,
      interactionRequestModel,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as ApiResponse<any>;

    return response;
  } catch (error) {
    console.error("Error adding interaction:", error);
    throw new Error("Failed to add interaction");
  }
};

export const getInteractions = async (conversationScriptId: string): Promise<ApiResponse<Interaction[]>> => {
  try {
    const token = useAuthStore.getState().token;
    const response = await httpRequest.get(
      `/interaction/getInteractions/${conversationScriptId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as ApiResponse<Interaction[]>;

    return response;
  } catch (error) {
    console.error("Error getting interactions:", error);
    throw new Error("Failed to get interactions");
  }
};

