import { ChatMessage } from "@/types";
import OpenAI from "openai";
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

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

export const transcribeAudio = async (audioUri: string, apiKey: string) => {
  try {
    if (!audioUri) {
      console.log("Audio URI received:", audioUri);
      throw new Error("No valid audio file provided");
    }
    
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    // Get file info first
    const fileInfo = await FileSystem.getInfoAsync(audioUri);
    console.log("File info:", fileInfo);

    if (!fileInfo.exists) {
      throw new Error("Audio file does not exist");
    }

    console.log("Uploading audio file:", audioUri);

    // Use FileSystem.uploadAsync for better file handling
    const response = await FileSystem.uploadAsync(
      'https://api.openai.com/v1/audio/transcriptions',
      audioUri,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Accept': 'application/json',
        },
        httpMethod: 'POST',
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: 'file',
        mimeType: 'audio/m4a',
        parameters: {
          model: 'whisper-1',
          language: 'en',
        },
      }
    );

    console.log("OpenAI Response:", response);

    if (response.status !== 200) {
      const errorText = response.body;
      console.error("OpenAI API Error:", errorText);
      throw new Error(`OpenAI API responded with ${response.status}: ${response.body}`);
    }

    const result = JSON.parse(response.body);

    return { text: result.text };
  } catch (error) {
    console.error("Detailed error:", error);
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