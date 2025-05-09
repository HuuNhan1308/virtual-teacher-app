import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";
import { Interaction, InteractionRequestModel, EntranceAudioLipsyncRequest, MultipleInteractionRequestModel } from "@/types";

export const addInteraction = async (interactionRequestModel: MultipleInteractionRequestModel): Promise<ApiResponse<Interaction[]>> => {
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
    ) as ApiResponse<Interaction[]>;

    return response;
  } catch (error) {
    console.error("Error adding interaction:", error);
    throw new Error("Failed to add interaction");
  }
};

export const addSingleInteraction = async (interactionRequestModel: InteractionRequestModel): Promise<ApiResponse<Interaction>> => {
  try {
    const token = useAuthStore.getState().token;

    console.log("[addSingleInteraction] interactionRequestModel", interactionRequestModel);
    const response = await httpRequest.post(
      `/interaction/addSingleInteraction`,
      interactionRequestModel,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as ApiResponse<Interaction>;

    return response;
  } catch (error) {
    console.error("Error adding single interaction:", error);
    throw new Error("Failed to add single interaction");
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

export const createEntranceAudioLipsync = async (
  request: EntranceAudioLipsyncRequest
): Promise<ApiResponse<void>> => {
  try {
    const response = await httpRequest.post(
      `/interaction/createAudioLipsyncEntranceInteraction`,
      request
    ) as ApiResponse<void>;

    return response;
  } catch (error) {
    console.error("Error creating audio/lipsync for entrance test:", error);
    throw new Error("Failed to create audio/lipsync for entrance test");
  }
};

export const getAudioAndLipSyncUrl = async (id: string, conversationScriptId: string, message?: string): Promise<ApiResponse<any>> => {
  try {
    const response = await httpRequest.post(`/interaction/getAudioAndLipSyncUrl`, 
      { message, id, conversationScriptId },
    ) as ApiResponse<any>;
    
    return response;
  } catch (error) {
    console.error("Error getting audio and lip sync url:", error);
    throw new Error("Failed to get audio and lip sync url");
  }
};
