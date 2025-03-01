import httpRequest from "@/lib/httpRequest";
import { LoginRequestModel, SignUpRequestModel } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";

export const login = async (loginModel: LoginRequestModel) => {
  try {
    const response = await httpRequest.post<ApiResponse>("/auth/login", loginModel);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const signUp = async (signUpModel: SignUpRequestModel) => {
  try {
    const response = await httpRequest.post<ApiResponse>("/auth/register", signUpModel);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};