import { useState, useRef, useEffect } from 'react';
import { ScrollView } from 'react-native';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { Message, OpenAIResponse } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';


export default function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      text: "Welcome to your English level assessment! I'll ask you a series of questions to evaluate your English proficiency. Please respond in English to the best of your ability. Are you ready to begin?", 
      translation: "Chào mừng bạn đến với bài đánh giá trình độ tiếng Anh! Tôi sẽ hỏi bạn một loạt câu hỏi để đánh giá khả năng tiếng Anh của bạn. Vui lòng trả lời bằng tiếng Anh với khả năng tốt nhất của bạn. Bạn đã sẵn sàng bắt đầu chưa?",
      progress: 0,
      isUser: false 
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Fetch entrance conversation prompt when component mounts
  useEffect(() => {
    const fetchEntrancePrompt = async () => {
      try {
        const userPersona = useLocalUserStore.getState().getUserPersona();
        const data = await getEntranceConversationPrompt(userPersona);
        setSystemPrompt(data);
      } catch (error) {
        console.error("Error fetching entrance prompt:", error);
      }
    };
    
    fetchEntrancePrompt();
  }, []);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  async function fetchChatResponse(messageHistory: Message[]) {
    const apiKey = useAPIKeyStore.getState().apiKey;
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

  async function sendMessage(text: string, callback: (message: Message) => Promise<void>) {
    if (!text.trim()) return;
    
    // Add user message
    const userMessage = { id: Date.now(), text, isUser: true };
    
    // Update UI with user message
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      // Get all messages including the new one
      const allMessages = [...messages, userMessage];
      console.log('All messages:', allMessages);
      
      // Call API to get response and parse it
      const { parsedResponse, responseContent } = await fetchChatResponse(allMessages);
      console.log('OpenAI response content:', parsedResponse);
      
      // Add response to message list
      const newMessageId = Date.now() + 1;
      const newMessage = {
        id: newMessageId,
        text: parsedResponse.answer,
        translation: parsedResponse.translation,
        progress: parsedResponse.progress,
        rawContent: responseContent,
        isUser: false
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Call callback to handle new message (e.g. play audio)
      await callback(newMessage);
    } catch (error) {
      console.error('Error in sendMessage:', error);
      // Handle error
      const errorMessage = "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.";
      
      const errorMsg = {
        id: Date.now() + 1,
        text: errorMessage,
        isUser: false
      };
      
      setMessages(prev => [...prev, errorMsg]);
      
      // Call callback with error message
      await callback(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    messages,
    inputMessage,
    setInputMessage,
    isLoading,
    showTextInput,
    setShowTextInput,
    scrollViewRef,
    sendMessage
  };
} 