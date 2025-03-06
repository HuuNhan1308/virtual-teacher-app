import { ChatMessage } from "@/types";
import OpenAI from "openai";

export const sendChatMessage = async (messages: ChatMessage[], apiKey: string) => {
  try {
    if (!Array.isArray(messages)) {
      throw new Error("Invalid messages format");
    }
    
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }
    
    const openai = new OpenAI({ apiKey });
    
    const completion = await openai.chat.completions.create({
      messages: messages.map((msg: ChatMessage) => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content
      })),
      model: "gpt-4o-mini",
    });
    
    return completion.choices[0].message;
  } catch (error) {
    console.error("Error sending chat message:", error);
    throw error;
  }
};

export const transcribeAudio = async (audioFile: any, apiKey: string) => {
  try {
    if (!audioFile) {
      throw new Error("No audio file provided");
    }
    
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }
    
    const openai = new OpenAI({ apiKey });
    
    const formData = new FormData();
    formData.append('file', {
      uri: audioFile.uri,
      type: 'audio/m4a',
      name: 'recording.m4a'
    } as any);
    
    const result = await openai.audio.transcriptions.create({
      file: formData,
      model: "whisper-1",
      language: "en",
    });

    return { text: result.text };
  } catch (error) {
    console.error("Error transcribing audio:", error);
    throw error;
  }
};

export const textToSpeech = async (text: string, apiKey: string, voice: string = "alloy") => {
  try {
    if (!text) {
      throw new Error("No text provided");
    }
    
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }
    
    const openai = new OpenAI({ apiKey });
    
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice as "alloy" | "ash" | "coral" | "echo" | "fable" | "onyx" | "nova" | "sage" | "shimmer",
      input: text,
    });

    // Return the ArrayBuffer directly
    return await mp3.arrayBuffer();
  } catch (error) {
    console.error("Error in text-to-speech conversion:", error);
    throw error;
  }
}; 