import httpRequest from "@/lib/httpRequest";
import { SignUpRequestModel } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function POST(request: Request) {
  try {
    const signUpModel: SignUpRequestModel = await request.json();
    const response = await httpRequest.post<ApiResponse>("/auth/register", signUpModel);
    return Response.json(response.data);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Registration failed" }, { status: 500 });
  }
} 