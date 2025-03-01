import { ChatMessage } from "@/types";
import OpenAI from "openai";

export async function POST(request: Request) {
  try {
    const { messages, apiKey } = await request.json();
    
    if (!Array.isArray(messages)) {
      return Response.json({ error: "Invalid messages format" }, { status: 400 });
    }
    
    if (!apiKey) {
      return Response.json({ error: "OpenAI API key not provided" }, { status: 400 });
    }
    
    const openai = new OpenAI({ apiKey });
    
    const completion = await openai.chat.completions.create({
      messages: messages.map((msg: ChatMessage) => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content
      })),
      model: "gpt-4o-mini",
    });
    
    return Response.json(completion.choices[0].message);
  } catch (error) {
    console.error("Error sending chat message:", error);
    return Response.json({ error: "Chat completion failed" }, { status: 500 });
  }
} 