import { useState, useEffect } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { Message } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';
import { createEntranceAudioLipsync } from '@/services/interactionServices';

export default function useEntranceTestChat(conversationId: string, initialProgress: number) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  const [progress, setProgress] = useState(initialProgress);
  const [rawResponses, setRawResponses] = useState<string[]>([]);

  // Fetch entrance test prompt when component mounts
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        setIsLoadingPrompt(true);
        
        console.log("[useEntranceTestChat] Fetching entrance test prompt");
        // Fetch entrance test prompt
        const account = useLocalUserStore.getState().getAccount();
        const entranceSystemPrompt = await getEntranceConversationPrompt(account);
        const newPrompt = entranceSystemPrompt.data;
        console.log("[useEntranceTestChat] Entrance test prompt loaded");
        
        setSystemPrompt(newPrompt);
      } catch (error) {
        console.error("[useEntranceTestChat] Error fetching prompt:", error);
      } finally {
        setIsLoadingPrompt(false);
      }
    };
    
    fetchPrompt();
  }, []);

  // Fetch first message after systemPrompt is set
  useEffect(() => {
    const fetchFirstMessage = async () => {
      // Only fetch first message if systemPrompt is set and no messages yet
      if (systemPrompt && messages.length === 0) {
        try {
          setIsLoadingPrompt(true);
          const firstMessage = await fetchChatResponse([]);
          
          // Create a message from the response
          if (firstMessage.parsedResponse) {
            const messageId = `msg_${Date.now()}`;
            const userAccount = useLocalUserStore.getState().getAccount();
            
            // Request audio and lipsync generation
            await createEntranceAudioLipsync({
              entranceTestId: conversationId,
              message: firstMessage.parsedResponse.answer,
              id: messageId,
              teacherCode: userAccount.profile?.virtualTeacher?.code || "alloy"
            });
            
            console.log("[useEntranceTestChat] Initial message sent for audio/lipsync processing");
            
            // Store the first response for future API calls
            setRawResponses([firstMessage.responseContent]);
          }
          
        } catch (error) {
          console.error("[useEntranceTestChat] Error fetching first message:", error);
        } finally {
          setIsLoadingPrompt(false);
        }
      }
    };
    
    fetchFirstMessage();
  }, [systemPrompt, messages.length, conversationId]);

  async function fetchChatResponse(messageHistory: Message[]) {
    const apiKey = useAPIKeyStore.getState().apiKey;
    console.log(`[useEntranceTestChat] Sending chat message. History length: ${messageHistory.length}`);
    const responseContent = await sendChatMessage(messageHistory, apiKey, systemPrompt);
    console.log(`[useEntranceTestChat] Received response: ${responseContent.substring(0, 100)}...`);
    
    // Store raw response in state
    setRawResponses(prev => [...prev, responseContent]);

    try {
      const parsedResponse = JSON.parse(responseContent);
      console.log("[useEntranceTestChat] Parsed response:", parsedResponse);
      
      return { parsedResponse, responseContent };
    } catch (error) {
      console.error('[useEntranceTestChat] Error parsing response:', error);
      const fallbackResponse = {
        answer: "Sorry, there was an error processing your request.",
        progress: progress,
        translation: "Xin lỗi, đã có lỗi xảy ra khi xử lý yêu cầu của bạn."
      };
      return { 
        parsedResponse: fallbackResponse, 
        responseContent: JSON.stringify(fallbackResponse) 
      };
    }
  }

  const sendMessage = async (message: string, onMessageReceived?: (message: Message) => Promise<void>) => {
    if (!message.trim() || isLessonCompleted) return;
    
    try {
      setIsLoading(true);
      console.log(`[useEntranceTestChat] Sending message: "${message}"`);
      
      // Add user message
      const userMessage: Message = {
        id: `msg_${Date.now()}`,
        message,
        role: "LEARNER"
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Create allMessages based on rawResponses and user messages from the state
      // Extract user messages from the state messages
      const userMessages = messages.filter(msg => msg.role === "LEARNER");
      
      // Interleave raw responses with user messages in alternating order
      const allMessages: Message[] = [];
      
      // Add raw responses with user messages in alternating order
      // The number to iterate should be the maximum of the two arrays
      const maxLength = Math.max(rawResponses.length, userMessages.length);
      
      for (let i = 0; i < maxLength; i++) {
        // Add raw response if available
        if (i < rawResponses.length) {
          allMessages.push({
            message: rawResponses[i],
            role: "TEACHER"
          });
        }
        
        // Add user message if available
        if (i < userMessages.length) {
          allMessages.push(userMessages[i]);
        }
      }
      
      // Add the current user message at the end
      allMessages.push(userMessage);
      console.log("[useEntranceTestChat] All messages prepared for API call:", allMessages);
      
      // Call API to get response and parse it
      const { parsedResponse } = await fetchChatResponse(allMessages);
      
      // Calculate the new progress value
      const newProgress = parsedResponse.progress !== undefined ? 
        Math.max(progress, parsedResponse.progress) : progress;
      
      // Update progress state
      setProgress(newProgress);
      console.log(`[useEntranceTestChat] Progress updated: ${newProgress}%`);
      
      // Generate a message ID for the teacher response
      const messageId = `msg_${Date.now()}`;
      const userAccount = useLocalUserStore.getState().getAccount();
      
      // Request audio and lipsync generation
      await createEntranceAudioLipsync({
        entranceTestId: conversationId,
        message: parsedResponse.answer,
        id: messageId,
        teacherCode: userAccount.profile?.virtualTeacher?.code || 'alloy'
      });
      
      console.log("[useEntranceTestChat] Teacher response sent for audio/lipsync processing");
      
      // Check if lesson is completed based on progress
      if (newProgress >= 100) {
        console.log("[useEntranceTestChat] Test completed!");
        setIsLessonCompleted(true);
      }
    } catch (error) {
      console.error('[useEntranceTestChat] Error sending message:', error);
      
      // Handle error
      const errorMessage: Message = {
        id: `msg_error_${Date.now()}`,
        message: "Sorry, there was an error processing your request.",
        translation: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.",
        role: 'TEACHER'
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      // Call callback with error message
      if (onMessageReceived) {
        await onMessageReceived(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    setMessages,
    isLoading,
    showTextInput,
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt,
    isChangingStep: false, // Entrance test doesn't have step changes
    progress,
    setProgress,
    currentStep: null, // Entrance test doesn't have steps
    sentenceStructures: null // Entrance test doesn't use sentence structures
  };
} 