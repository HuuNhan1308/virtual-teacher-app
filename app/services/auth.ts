import axios from "../api/axios";
import { LoginRequestModel, SignUpRequestModel } from "../models/auth.model";


export const login = async (loginModel: LoginRequestModel) => {
  try {
    const response = await axios.post("/auth/login", loginModel);
    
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
    const response = await axios.post("/auth/register", signUpModel);
    if (response) {
      return response?.data;
    }
  }
  catch (error) {
    console.error(error);
    throw error;
  }
}