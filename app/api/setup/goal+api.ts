import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function GET(request: Request) {
  try {
    const response = await httpRequest.get("/settings/getGoals") as ApiResponse<any>;
    return Response.json(response.data);
  } catch (error) {
    console.error("Error getting goals:", error);
    return Response.json({ error: "Failed to get goals" }, { status: 500 });
  }
}
