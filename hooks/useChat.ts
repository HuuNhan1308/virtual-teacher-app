import { useState, useRef, useEffect } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { Message, OpenAIResponse } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';
import { getConversationScriptAsPrompt } from '@/services/conversationService';
import useTextToSpeech from './useTextToSpeech';

export default function useChat(conversationId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  
  const { playMessageAudio } = useTextToSpeech();
  
  // Fetch conversation prompt when component mounts
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        setIsLoadingPrompt(true);
        
        let promptData;
        
        // Check if it's an entrance test or a specific conversation
        if (conversationId === 'ENTRANCE_TEST') {
          // Fetch entrance test prompt
          const account = useLocalUserStore.getState().getAccount();
          promptData = await getEntranceConversationPrompt(account);
        } else if (conversationId) {
          // Fetch specific conversation prompt
          promptData = await getConversationScriptAsPrompt(conversationId);
        } else {
          throw new Error("No conversation ID provided");
        }
        
        setSystemPrompt(promptData.data);
      } catch (error) {
        console.error("Error fetching prompt:", error);
      } finally {
        setIsLoadingPrompt(false);
      }
    };
    
    fetchPrompt();
  }, [conversationId]);

  // Separate useEffect to handle fetching the first message after systemPrompt is set
  useEffect(() => {
    const fetchFirstMessage = async () => {
      if (systemPrompt && messages.length === 0) {
        try {
          setIsLoadingPrompt(true);
          const firstMessage = await fetchChatResponse([]);
          console.log("firstMessage", firstMessage);
          
          // Add the first AI message
          const aiMessage: Message = {
            id: Date.now(),
            text: firstMessage.parsedResponse.answer,
            translation: firstMessage.parsedResponse.translation,
            progress: firstMessage.parsedResponse.progress,
            rawContent: firstMessage.responseContent,
            isUser: false
          };
          
          setMessages([aiMessage]);
        } catch (error) {
          console.error("Error fetching first message:", error);
        } finally {
          setIsLoadingPrompt(false);
        }
      }
    };
    
    fetchFirstMessage();
  }, [systemPrompt]);

  // Kiểm tra progress khi messages thay đổi
  useEffect(() => {
    // Kiểm tra message cuối cùng từ AI
    const lastAIMessage = [...messages].reverse().find(msg => !msg.isUser);
    
    if (lastAIMessage && typeof lastAIMessage.progress === 'number' && lastAIMessage.progress >= 100) {
      setIsLessonCompleted(true);
    }
  }, [messages]);

  async function fetchChatResponse(messageHistory: Message[]) {
    // // Tạo fake response để test
    // const fakeResponse = {
    //   answer: "Great! You've completed all the questions. Your English level assessment is now complete. Based on your responses, you demonstrate a good command of English. Would you like to continue improving your English skills with our full course?",
    //   translation: "Tuyệt vời! Bạn đã hoàn thành tất cả các câu hỏi. Bài đánh giá trình độ tiếng Anh của bạn đã hoàn tất. Dựa trên các câu trả lời của bạn, bạn thể hiện khả năng tiếng Anh tốt. Bạn có muốn tiếp tục cải thiện kỹ năng tiếng Anh với khóa học đầy đủ của chúng tôi không?",
    //   progress: 100
    // };
    
    // return {
    //   parsedResponse: fakeResponse,
    //   responseContent: JSON.stringify(fakeResponse)
    // };

    const apiKey = useAPIKeyStore.getState().apiKey;
    console.log("systemPrompt", systemPrompt)
    const responseContent = await sendChatMessage(messageHistory, apiKey, systemPrompt);
    
    try {
      const parsedResponse = JSON.parse(responseContent) as OpenAIResponse;
      return { parsedResponse, responseContent };
    } catch (error) {
      console.error('Error parsing OpenAI response:', error);
      const fallbackResponse = {
        answer: "Sorry, there was an error processing your request.",
        progress: 0,
        translation: "Xin lỗi, đã có lỗi xảy ra khi xử lý yêu cầu của bạn."
      } as OpenAIResponse;
      return { 
        parsedResponse: fallbackResponse, 
        responseContent: JSON.stringify(fallbackResponse) 
      };
    }
  }

  const sendMessage = async (text: string, onMessageReceived?: (message: Message) => Promise<void>) => {
    if (!text.trim() || isLessonCompleted) return;
    
    try {
      setIsLoading(true);
      
      // Add user message
      const userMessage: Message = {
        id: Date.now(),
        text,
        isUser: true,
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Get all messages including the new one
      const allMessages = [...messages, userMessage];
      
      // Call API to get response and parse it
      const { parsedResponse, responseContent } = await fetchChatResponse(allMessages);
      
      console.log('OpenAI response content:', parsedResponse.progress);
      
      // Add response to message list
      const aiMessage: Message = {
        id: Date.now() + 1,
        text: parsedResponse.answer,
        translation: parsedResponse.translation,
        progress: parsedResponse.progress,
        rawContent: responseContent,
        isUser: false
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Call the callback if provided
      if (onMessageReceived) {
        await onMessageReceived(aiMessage);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Handle error
      const errorMessage = "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.";
      
      const errorMsg = {
        id: Date.now() + 1,
        text: errorMessage,
        isUser: false
      };
      
      setMessages(prev => [...prev, errorMsg]);
      
      // Call callback with error message
      if (onMessageReceived) {
        await onMessageReceived(errorMsg);
      } else {
        await playMessageAudio(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    isLoading,
    showTextInput,
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt
  };
} 