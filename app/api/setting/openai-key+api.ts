import * as httpRequest from "@/lib/httpRequest";
import { ApiResponse } from "@/types/ApiResponse.model";

export async function GET() {
  try {
    const response = await httpRequest.get("/settings/getOpenAIKey") as ApiResponse<string>;
    return Response.json({ key: response.data });
  } catch (error) {
    console.error("Error getting OpenAI key:", error);
    return Response.json({ error: "Failed to get OpenAI key" }, { status: 500 });
  }
} 