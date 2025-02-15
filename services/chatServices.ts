import * as httpRequest from "@/lib/httpRequest";
import { ChatMessage } from "@/types";

export const sendChatMessage = async (messages: ChatMessage[]) => {
  console.log("messages", messages);
  try {
    const response = await httpRequest.post("/chat/completion", {
      messages: messages,
    });
    return response;
  } catch (error) {
    console.error("Error sending chat message:", error);
    throw error;
  }
};
