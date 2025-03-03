import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function GET(request: Request) {
  try {
    const response = await httpRequest.get("/settings/getHobbies") as ApiResponse<any>;
    return Response.json(response.data);
  } catch (error) {
    console.error("Error getting hobbies:", error);
    return Response.json({ error: "Failed to get hobbies" }, { status: 500 });
  }
}
