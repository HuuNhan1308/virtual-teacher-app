import { EvaluationMessage, Message, AudioProcessingResult, OpenAIResponse } from '@/types';
import { ApiResponse } from '@/types/ApiResponse.model';
import OpenAI from "openai";
import * as FileSystem from 'expo-file-system';
import httpRequest from '@/lib/httpRequest';
import { getAssessmentLevelUpPrompt } from './settingServices';

export const sendChatMessage = async (messages: Message[], apiKey: string, systemPrompt: string | null = null) => {
  try {
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    // Create OpenAI instance
    const openai = new OpenAI({ apiKey });

    // Prepare messages for OpenAI API
    const formattedMessages: Array<{ role: 'user' | 'assistant' | 'system', content: string }> = [];

    // Add system prompt if exists
    if (systemPrompt) {
      formattedMessages.push({
        role: 'system',
        content: systemPrompt
      });
    }

    // Add user and assistant messages
    messages.forEach(msg => {
      if (msg.role === "LEARNER") {
        formattedMessages.push({
          role: 'user',
          content: msg.message
        });
      } else {
        // For assistant messages, use rawContent directly if available
        formattedMessages.push({
          role: 'assistant',
          content: msg.message || ""
        });
      }
    });

    // Call OpenAI API using the SDK and return raw completion
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: formattedMessages,
      response_format: { type: "json_object" }
    });

    const content = completion.choices[0]?.message?.content || "";
    return content;
  } catch (error) {
    console.error('Error sending chat message:', error);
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

    const fileInfo = await FileSystem.getInfoAsync(audioUri);

    if (!fileInfo.exists) {
      throw new Error("Audio file does not exist");
    }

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

export const textToSpeech = async (text: string, voice: string = "alloy", name: string) => {
  try {
    if (!text) {
      throw new Error("No text provided");
    }

    const response = await httpRequest.post<ApiResponse<{
      parts: AudioProcessingResult[],
      totalParts: number
    }>>('/textToSpeech/generate', {
      text,
      voice,
      name
    });

    return response.data.data;
  } catch (error) {
    console.error("Error in text-to-speech conversion:", error);
    throw error;
  }
};

export const getTextToSpeechUrls = async (name: string) => {
  try {
    if (!name) {
      throw new Error("No name provided");
    }

    const response = await httpRequest.get<ApiResponse<{
      audioUrls: string[];
      lipSyncUrls: string[];
    }>>(`/textToSpeech/urls/${name}`);

    return response.data.data;
  } catch (error) {
    console.error("Error fetching text-to-speech URLs:", error);
    throw error;
  }
};

export const evaluateEnglishLevel = async (messages: EvaluationMessage[], apiKey: string) => {
  try {
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    // Create OpenAI instance
    const openai = new OpenAI({ apiKey });

    // Format conversation content
    const conversationContent = messages
      .map(msg => `${msg.isUser ? 'Student' : 'Teacher'}: ${msg.text}`)
      .join('\n');

    // Create system prompt
    const systemPrompt = `You are an experienced ESL/EFL teacher tasked with evaluating the English proficiency level of a learner based on a conversation. The conversation content is provided below.

CONVERSATION CONTENT:
${conversationContent}

EVALUATION OBJECTIVE:
Assess the learner's English proficiency level according to the CEFR (Common European Framework of Reference for Languages) scale, which includes levels from A1 (Beginner) to C2 (Proficient).

ASSESSMENT CRITERIA:
- **Grammar and Sentence Structure:** Ability to form correct sentences, use appropriate verb tenses, and handle basic grammatical structures.
- **Vocabulary:** Range and accuracy of vocabulary used, including common expressions and idioms.
- **Coherence and Cohesion:** Ability to link ideas logically and maintain a coherent conversation flow.

LEVEL DEFINITIONS:
- **A1 (Beginner):** Can understand and use familiar, everyday expressions. Can introduce themselves and others and can ask and answer questions about personal details.
- **A2 (Elementary):** Can understand sentences and frequently used expressions related to areas of most immediate relevance. Can communicate in simple and routine tasks requiring a simple and direct exchange of information.
- **B1 (Intermediate):** Can understand the main points of clear standard input on familiar matters regularly encountered in work, school, leisure, etc. Can deal with most situations likely to arise while traveling in an area where the language is spoken.
- **B2 (Upper-Intermediate):** Can understand the main ideas of complex text on both concrete and abstract topics, including technical discussions in their field of specialization. Can interact with a degree of fluency and spontaneity that makes regular interaction with native speakers quite possible.
- **C1 (Advanced):** Can understand a wide range of demanding, longer texts, and recognize implicit meaning. Can express ideas fluently and spontaneously without much obvious searching for expressions.
- **C2 (Proficient):** Can understand virtually everything heard or read with ease. Can summarize information from different spoken and written sources, reconstructing arguments and accounts in a coherent presentation.

RESPONSE FORMAT:
Please respond in JSON format with the following structure:
{
  "level": "[The assessed English proficiency level, e.g., A1, A2, B1, B2, C1, C2]",
  "rationale": "[A brief explanation of why this level was chosen, highlighting specific strengths and weaknesses in grammar, vocabulary, fluency, and coherence]"
}`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: 'system',
          content: systemPrompt
        }
      ],
    });

    const content = completion.choices[0]?.message?.content || "";
    console.log('English level evaluation:', content);

    try {
      return JSON.parse(content);
    } catch (error) {
      console.error('Error parsing evaluation response:', error);
      return {
        level: "Unknown",
        rationale: "Could not determine level due to parsing error."
      };
    }
  } catch (error) {
    console.error('Error evaluating English level:', error);
    throw error;
  }
};

export const convertOpenAIResponseToMessage = (response: any, conversationScriptId?: string): Message[] => {
  // Handle both 'answer' and 'answers' fields
  const answers = response.answers || [];
  const answerArray = Array.isArray(answers) ? answers : [answers];

  return answerArray.map((answerText) => ({
    message: answerText,
    progress: response.progress,
    role: 'TEACHER',
    conversationScriptId: conversationScriptId,
  }));
};

export const translateText = async (text: string, apiKey: string): Promise<string> => {
  try {
    if (!text) {
      throw new Error("No text provided for translation");
    }
    
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    // Create OpenAI instance
    const openai = new OpenAI({ apiKey });

    // Create system prompt for translation
    const systemPrompt = "You are a high-quality English to Vietnamese translator. Translate the following English text to Vietnamese. Provide ONLY the translated text without any explanations, notes, or original text.";

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: text
        }
      ],
    });

    const translatedText = completion.choices[0]?.message?.content || "";
    return translatedText;
  } catch (error) {
    console.error('Error translating text:', error);
    throw error;
  }
};

export const handleLevelUp = async (messages: EvaluationMessage[], apiKey: string, currentLevel: string) => {
  try {
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    // Create OpenAI instance
    const openai = new OpenAI({ apiKey });

    const conversationContent = messages
      .map(msg => `${msg.isUser ? 'Student' : 'Teacher'}: ${msg.text}`)
      .join('\n');

    var systemPrompt = await getAssessmentLevelUpPrompt();

    systemPrompt = systemPrompt + "\n\n" + "CONVERSATION CONTENT: "  + conversationContent + "\n\n" + "CURRENT LEVEL: " + currentLevel;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: 'system',
          content: systemPrompt
        }
      ],
    });


    const message = completion.choices[0].message.content;

    let result;
    try {
      result = JSON.parse(message || "");
      console.log("isLevelUp:", result?.isLevelUp);
      console.log("Feedback:", result?.feedback);
      console.log("nextLevel:", result?.nextLevel);
    } catch (err) {
      console.error("Failed to parse completion as JSON:", err);
      console.log("Raw message:", message);
      // Provide a fallback result object
      result = {
        isLevelUp: false,
        feedback: "Unable to process assessment response.",
        nextLevel: currentLevel
      };
    }

    return result;

  }

  catch (error) {
    console.error('Error evaluating level up:', error);
    throw error;
  }
}

export const getResponseHint = async (messages: Message[], apiKey: string, context?: string) => {
  try {
    if (!apiKey) {
      throw new Error("OpenAI API key not provided");
    }

    if (!messages || messages.length === 0) {
      throw new Error("No chat history provided");
    }

    // Create OpenAI instance
    const openai = new OpenAI({ apiKey });

    // Format the conversation history
    const conversationHistory = messages
      .slice(-10) // Take last 10 messages for context
      .map(msg => {
        const role = msg.role === "LEARNER" ? "Student" : "Teacher";
        return `${role}: ${msg.message}`;
      })
      .join('\n');

    // Create system prompt for generating hints
    const systemPrompt = `You are an English learning assistant helping students improve their conversation skills. Your task is to analyze the ongoing conversation and provide a helpful hint to guide the student's next response.

CONVERSATION HISTORY:
${conversationHistory}

${context ? `ADDITIONAL CONTEXT: ${context}` : ''}

INSTRUCTIONS:
1. Analyze the conversation flow and the teacher's last message
2. Identify what kind of response would be most appropriate for the student
3. Provide a helpful hint that guides the student without giving away the exact answer
4. Create a concrete example response that the student can follow, adapt, or use as inspiration
5. Focus on encouraging natural conversation while helping the student practice specific language skills
6. Keep the hint concise, clear, and encouraging
7. Make the example response natural and appropriate for the conversation context

RESPONSE FORMAT:
Provide your response as a JSON object with the following structure:
{
  "hint": "[A helpful hint that guides the student on how to respond, focusing on conversation flow, grammar patterns, or vocabulary they should use]",
  "exampleResponse": "[A concrete example response that the student can follow, adapt, or use as inspiration for their reply]"
}

Remember to be supportive and educational while maintaining the natural flow of conversation.`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: 'system',
          content: systemPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 300
    });

    const content = completion.choices[0]?.message?.content || "";
    
    try {
      const hintResponse = JSON.parse(content);
      return hintResponse;
    } catch (parseError) {
      console.error('Error parsing hint response:', parseError);
      // Return a fallback response if JSON parsing fails
      return {
        hint: "Try to respond naturally to continue the conversation. Think about what the teacher just said and how you can engage with their question or comment.",
        exampleResponse: "That's interesting! Could you tell me more about that?"
      };
    }
  } catch (error) {
    console.error('Error getting response hint:', error);
    throw error;
  }
};



