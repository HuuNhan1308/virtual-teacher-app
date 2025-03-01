import { ChatMessage } from "@/types";
import OpenAI from "openai";
import useAPIKeyStore from "@/store/APIKeyStore";
import * as FileSystem from 'expo-file-system';

const getOpenAIInstance = () => {
  const apiKey = useAPIKeyStore.getState().apiKey;
  if (!apiKey) {
    throw new Error("OpenAI API key not found");
  }
  return new OpenAI({ apiKey });
};

export const sendChatMessage = async (messages: ChatMessage[]) => {
  console.log("messages", messages);
  try {
    const openai = getOpenAIInstance();
    const completion = await openai.chat.completions.create({
      messages: messages.map(msg => ({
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

export const speechToText = async (audioUri: string) => {
  try {
    // Sử dụng Expo FileSystem để gửi file trực tiếp
    const formData = new FormData();
    formData.append('file', {
      uri: audioUri,
      name: 'audio.m4a',
      type: 'audio/m4a',
    } as any);
    formData.append('model', 'whisper-1');
    formData.append('language', 'vi');
    
    // Gửi request trực tiếp đến OpenAI API
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${useAPIKeyStore.getState().apiKey}`,
      },
      body: formData,
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    return result.text;
  } catch (error) {
    console.error("Error transcribing audio:", error);
    throw error;
  }
};


