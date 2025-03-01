import httpRequest from "@/lib/httpRequest";
import { LoginRequestModel } from "@/types";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function POST(request: Request) {
  try {
    const loginModel: LoginRequestModel = await request.json();
    const response = await httpRequest.post<ApiResponse>("/auth/login", loginModel);
    return Response.json(response.data);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Login failed" }, { status: 500 });
  }
} 