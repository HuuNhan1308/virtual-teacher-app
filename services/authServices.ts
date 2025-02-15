import httpRequest from "@/lib/httpRequest";
import { LoginRequestModel, SignUpRequestModel } from "@/types";


export const login = async (loginModel: LoginRequestModel) => {
  try {
    const response = await httpRequest.post("/auth/login", loginModel);
    
    if (response) {
        return response?.data;
    }
    
  }
  catch (error) {
    console.error(error);
    throw error;
  }
};

export const signUp = async (signUpModel: SignUpRequestModel) => {
  try {
    const response = await httpRequest.post("/auth/register", signUpModel);
    if (response) {
      return response?.data;
    }
  }
  catch (error) {
    console.error(error);
    throw error;
  }
}