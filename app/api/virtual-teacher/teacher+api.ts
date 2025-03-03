import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function POST(request: Request) {
  try {
    const response = await httpRequest.post("/teacher/getAllTeachers", {}) as ApiResponse<any>;
    return Response.json(response.data);
  } catch (error) {
    console.error("Error getting teachers:", error);
    return Response.json({ error: "Failed to get teachers" }, { status: 500 });
  }
}
