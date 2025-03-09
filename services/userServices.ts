import httpRequest from "@/lib/httpRequest";
import { Account } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";
import useAuthStore from "@/store/AuthStore";

interface ProfileApiRequest {
  hobbies: string;
  goals: string;
  isMale: boolean;
  age: string;
  level: string;
  fullName: string;
  virtualTeacherId: string | null;
}

export const updateProfile = async (account: Account): Promise<ApiResponse> => {
  try {
    // Lấy token từ AuthStore
    const token = useAuthStore.getState().token;
    
    if (!token) {
      throw new Error("Not authenticated. Please login first.");
    }
    
    // Chuyển đổi từ Account (có profile) sang định dạng API request
    const apiRequest: ProfileApiRequest = {
      hobbies: account.profile?.hobbies || '',
      goals: account.profile?.goals || '',
      isMale: account.profile?.isMale || false,
      age: account.profile?.age || '',
      level: account.profile?.level || '',
      fullName: account.profile?.fullName || '',
      virtualTeacherId: account.profile?.virtualTeacherId || null,
    };

    const response = await httpRequest.put<ApiResponse>(
      "/account/updateProfile", 
      apiRequest,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    
    // Kiểm tra response từ API
    if (response.data.statusCode !== 200) {
      throw new Error(response.data.message || "Profile update failed");
    }
    
    return response.data;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

/**
 * Lấy thông tin tài khoản người dùng hiện tại, tự động lấy token từ AuthStore
 */
export const getMyAccount = async (): Promise<ApiResponse<Account>> => {
  try {
    // Lấy token từ AuthStore
    const token = useAuthStore.getState().token;
    
    if (!token) {
      throw new Error("Not authenticated. Please login first.");
    }
    
    const response = await httpRequest.get<ApiResponse<Account>>(
      "/account/getMyAccount", 
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    
    // Kiểm tra response từ API
    if (response.data.statusCode !== 200) {
      throw new Error(response.data.message || "Failed to fetch account information");
    }
    
    return response.data;
  } catch (error) {
    console.error("Error fetching account:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
