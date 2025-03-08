import httpRequest from "@/lib/httpRequest";
import { UserData } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";


export const updateProfile = async (profileData: UserData): Promise<ApiResponse> => {
  try {
    const response = await httpRequest.put<ApiResponse>("/account/updateProfile", profileData);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error("Profile update failed");
  }
};
