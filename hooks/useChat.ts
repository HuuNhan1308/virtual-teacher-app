import { useState, useRef, useEffect } from 'react';
import { ScrollView } from 'react-native';
import useAPIKeyStore from '@/store/APIKeyStore';
import { ChatMessage } from '@/types';

export interface Message {
  id: number;
  text: string | null;
  isUser: boolean;
}

export default function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: `Xin chào, tôi là trợ lý ảo của bạn, tôi có thể giúp gì được cho bạn?`, isUser: false },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Theo dõi thay đổi của messages để scroll xuống dưới
  useEffect(() => {
    if (scrollViewRef.current) {
      // Đợi một chút để đảm bảo UI đã render
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  async function sendMessage(text: string, callback: (message: Message) => Promise<void>) {
    if (!text.trim()) return;
    
    // Thêm tin nhắn của user
    const userMessage = { id: Date.now(), text, isUser: true };
    
    // Cập nhật UI với tin nhắn người dùng
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      // Lấy tất cả tin nhắn bao gồm tin nhắn mới
      const allMessages = [...messages, userMessage];
      
      // Chuyển đổi sang định dạng API
      const messageHistory = allMessages.map(msg => ({
        role: msg.isUser ? "user" : "assistant",
        content: msg.text
      })) as ChatMessage[];
      
      // Gọi API để lấy phản hồi
      const responseData = await fetchChatResponse(messageHistory);
      const assistantResponse = responseData.content;
      
      // Thêm phản hồi vào danh sách tin nhắn
      const newMessageId = Date.now() + 1;
      const newMessage = {
        id: newMessageId,
        text: assistantResponse,
        isUser: false
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Gọi callback để xử lý tin nhắn mới (ví dụ: phát âm thanh)
      await callback(newMessage);
    } catch (error) {
      // Xử lý lỗi
      const errorMessage = "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.";
      
      const errorMsg = {
        id: Date.now() + 1,
        text: errorMessage,
        isUser: false
      };
      
      setMessages(prev => [...prev, errorMsg]);
      
      // Gọi callback với thông báo lỗi
      await callback(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchChatResponse(messageHistory: ChatMessage[]) {
    const response = await fetch('/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        messages: messageHistory,
        apiKey: useAPIKeyStore.getState().apiKey
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status}`);
    }
    
    return await response.json();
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