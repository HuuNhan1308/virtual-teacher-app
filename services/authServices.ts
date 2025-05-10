import httpRequest from "@/lib/httpRequest";
import { LoginRequestModel, SignUpRequestModel } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";

export const login = async (loginModel: LoginRequestModel): Promise<ApiResponse<string>> => {
  try {
    const response = await httpRequest.post<ApiResponse<string>>("/auth/login", loginModel);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error("Login failed");
  }
};

export const register = async (signUpModel: SignUpRequestModel): Promise<ApiResponse> => {
  try {
    const response = await httpRequest.post<ApiResponse>("/auth/register", signUpModel);
    return response.data;
  } catch (error) {
    console.error(error);
    throw new Error("Registration failed");
  }
}; 