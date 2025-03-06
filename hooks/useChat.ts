import { useState, useRef, useEffect } from 'react';
import { ScrollView } from 'react-native';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { ChatMessage, Message, OpenAIResponse } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';


export default function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "Welcome to your English level assessment! I'll ask you a series of questions to evaluate your English proficiency. Please respond in English to the best of your ability. Are you ready to begin?", isUser: false }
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
        console.error('Error fetching entrance prompt:', error);
      }
    };
    
    fetchEntrancePrompt();
  }, []);

  // Theo dõi thay đổi của messages để scroll xuống dưới
  useEffect(() => {
    if (scrollViewRef.current) {
      // Đợi một chút để đảm bảo UI đã render
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  async function fetchChatResponse(messageHistory: ChatMessage[]) {
    const apiKey = useAPIKeyStore.getState().apiKey;
    const response = await sendChatMessage(messageHistory, apiKey);
    return response;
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
      
      // Convert to API format
      const messageHistory = allMessages.map(msg => ({
        role: msg.isUser ? "user" : "assistant",
        content: msg.text
      })) as ChatMessage[];
      
      // Add system prompt if exists
      if (systemPrompt) {
        messageHistory.unshift({
          role: "system",
          content: systemPrompt
        });
      }
      
      // Call API to get response
      const responseData = await fetchChatResponse(messageHistory);
      console.log('Response data:', responseData);

      // Parse the response as OpenAIResponse
      const openAIResponse = responseData as unknown as OpenAIResponse;
      
      // Add response to message list
      const newMessageId = Date.now() + 1;
      const newMessage = {
        id: newMessageId,
        text: openAIResponse.answer,
        translation: openAIResponse.translation,
        progress: openAIResponse.progress,
        isUser: false
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Call callback to handle new message (e.g. play audio)
      await callback(newMessage);
    } catch (error) {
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