import { useState, useRef, useEffect } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { Message, OpenAIResponse } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';
import useTextToSpeech from './useTextToSpeech';

export default function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1, 
      isUser: false, 
      progress: 0, 
      text: "Welcome to your English level assessment! I'll ask you a series of questions to evaluate your English proficiency. Please respond in English to the best of your ability. Are you ready to begin?", 
      translation: "Chào mừng bạn đến với bài đánh giá trình độ tiếng Anh! Tôi sẽ hỏi bạn một loạt câu hỏi để đánh giá khả năng tiếng Anh của bạn. Vui lòng trả lời bằng tiếng Anh với khả năng tốt nhất của bạn. Bạn đã sẵn sàng bắt đầu chưa?"
    },
    { 
      id: 1742130103248, 
      isUser: true, 
      text: "I'm ready."
    },
    {
      id: 1742130105262, 
      isUser: false, 
      progress: 10, 
      rawContent: "{\"answer\": \"That's wonderful to hear, Nhan! Let's get started. Hello! It's great to meet you today! To begin, can you tell me how you usually greet someone new?\", \"progress\": 10, \"translation\": \"Thật tuyệt khi nghe điều đó, Nhan! Hãy bắt đầu nhé. Xin chào! Rất vui được gặp bạn hôm nay! Để bắt đầu, bạn có thể cho tôi biết bạn thường chào ai đó mới như thế nào không?\"}",
      text: "That's wonderful to hear, Nhan! Let's get started. Hello! It's great to meet you today! To begin, can you tell me how you usually greet someone new?",
      translation: "Thật tuyệt khi nghe điều đó, Nhan! Hãy bắt đầu nhé. Xin chào! Rất vui được gặp bạn hôm nay! Để bắt đầu, bạn có thể cho tôi biết bạn thường chào ai đó mới như thế nào không?"
    },
    {
      id: 1742130256992, 
      isUser: true, 
      text: "Hello, it's nice to meet you"
    },
    {
      id: 1742130259877, 
      isUser: false, 
      progress: 20, 
      rawContent: "{\"answer\": \"Great job, Nhan! That's a perfect greeting. Now, let me introduce myself. My name is Shimmer. I'm 25 years old, and I'm from the United States. How about you? Can you tell me your name and how old you are?\", \"progress\": 20, \"translation\": \"Tuyệt lắm, Nhan! Đó là một lời chào hoàn hảo. Bây giờ, để tôi giới thiệu về bản thân. Tên tôi là Shimmer. Tôi 25 tuổi và tôi đến từ Hoa Kỳ. Còn bạn? Bạn có thể cho tôi biết tên bạn và bạn bao nhiêu tuổi không?\"}",
      text: "Great job, Nhan! That's a perfect greeting. Now, let me introduce myself. My name is Shimmer. I'm 25 years old, and I'm from the United States. How about you? Can you tell me your name and how old you are?",
      translation: "Tuyệt lắm, Nhan! Đó là một lời chào hoàn hảo. Bây giờ, để tôi giới thiệu về bản thân. Tên tôi là Shimmer. Tôi 25 tuổi và tôi đến từ Hoa Kỳ. Còn bạn? Bạn có thể cho tôi biết tên bạn và bạn bao nhiêu tuổi không?"
    },
    {
      id: 1742130284942, 
      isUser: true, 
      text: "My name is Nhung. I'm 22 years old."
    },
    {
      id: 1742130286324, 
      isUser: false, 
      progress: 30, 
      rawContent: "{\"answer\": \"Nice to meet you, Nhung! Now, which country are you from?\", \"progress\": 30, \"translation\": \"Rất vui được gặp bạn, Nhung! Bây giờ, bạn đến từ nước nào?\"}",
      text: "Nice to meet you, Nhung! Now, which country are you from?",
      translation: "Rất vui được gặp bạn, Nhung! Bây giờ, bạn đến từ nước nào?"
    },
    {
      id: 1742130304619, 
      isUser: true, 
      text: "I'm living in Vietnam and at Ho Chi Minh City"
    },
    {
      id: 1742130306679, 
      isUser: false, 
      progress: 40, 
      rawContent: "{\"answer\": \"That's nice, Nhung! So, you're from Vietnam and you live in Ho Chi Minh City. What are some of your hobbies? What do you enjoy doing in your free time?\", \"progress\": 40, \"translation\": \"Thật tuyệt, Nhung! Vậy bạn đến từ Việt Nam và bạn sống ở Thành phố Hồ Chí Minh. Một số sở thích của bạn là gì? Bạn thích làm gì trong thời gian rảnh?\"}",
      text: "That's nice, Nhung! So, you're from Vietnam and you live in Ho Chi Minh City. What are some of your hobbies? What do you enjoy doing in your free time?",
      translation: "Thật tuyệt, Nhung! Vậy bạn đến từ Việt Nam và bạn sống ở Thành phố Hồ Chí Minh. Một số sở thích của bạn là gì? Bạn thích làm gì trong thời gian rảnh?"
    },
    {
      id: 1742130343288, 
      isUser: true, 
      text: "I like to play pillar kind of snooker game with my friends and myself."
    },
    {
      id: 1742130345313, 
      isUser: false, 
      progress: 50, 
      rawContent: "{\"answer\": \"That sounds fun, Nhung! I think you mean 'pool' or 'snooker' games. It's great to enjoy games with friends! Can you tell me why you enjoy playing snooker?\", \"progress\": 50, \"translation\": \"Nghe có vẻ thú vị, Nhung! Tôi nghĩ bạn đang nói về trò chơi 'billiards' hoặc 'snooker'. Thật tuyệt khi chơi cùng bạn bè! Bạn có thể cho tôi biết tại sao bạn thích chơi snooker không?\"}",
      text: "That sounds fun, Nhung! I think you mean 'pool' or 'snooker' games. It's great to enjoy games with friends! Can you tell me why you enjoy playing snooker?",
      translation: "Nghe có vẻ thú vị, Nhung! Tôi nghĩ bạn đang nói về trò chơi 'billiards' hoặc 'snooker'. Thật tuyệt khi chơi cùng bạn bè! Bạn có thể cho tôi biết tại sao bạn thích chơi snooker không?"
    },
    {
      id: 1742130381817, 
      isUser: true, 
      text: "Because this game I use so much mind to think of the cue ball control the position"
    },
    {
      id: 1742130384965, 
      isUser: false, 
      progress: 60, 
      rawContent: "{\"answer\": \"That's a good reason, Nhung! Playing snooker requires a lot of strategy and thinking, doesn't it? You can say, \\\"I enjoy this game because it makes me think a lot about controlling the cue ball's position.\\\" Do you have a favorite player or a favorite moment from playing snooker?\", \"progress\": 60, \"translation\": \"Đó là một lý do hay, Nhung! Chơi snooker đòi hỏi nhiều chiến lược và suy nghĩ, đúng không? Bạn có thể nói, \\\"Tôi thích trò chơi này vì nó khiến tôi nghĩ nhiều về việc điều khiển vị trí của quả bi.\\\" Bạn có cầu thủ yêu thích nào hoặc khoảnh khắc nào yêu thích từ khi chơi snooker không?\"}",
      text: "That's a good reason, Nhung! Playing snooker requires a lot of strategy and thinking, doesn't it? You can say, \"I enjoy this game because it makes me think a lot about controlling the cue ball's position.\" Do you have a favorite player or a favorite moment from playing snooker?",
      translation: "Đó là một lý do hay, Nhung! Chơi snooker đòi hỏi nhiều chiến lược và suy nghĩ, đúng không? Bạn có thể nói, \"Tôi thích trò chơi này vì nó khiến tôi nghĩ nhiều về việc điều khiển vị trí của quả bi.\" Bạn có cầu thủ yêu thích nào hoặc khoảnh khắc nào yêu thích từ khi chơi snooker không?"
    },
    {
      id: 1742130486879, 
      isUser: true, 
      text: "I enjoy this game because it makes me think a lot about controlling a cue ball position."
    },
    {
      id: 1742130489125, 
      isUser: false, 
      progress: 80, 
      rawContent: "{\"answer\": \"Excellent, Nhung! That's a great way to express your thoughts. Now, let's wrap up our conversation. How would you say goodbye to someone you enjoyed talking to? What do you usually say?\", \"progress\": 80, \"translation\": \"Tuyệt vời, Nhung! Đó là một cách tuyệt vời để diễn đạt suy nghĩ của bạn. Bây giờ, hãy kết thúc cuộc trò chuyện của chúng ta. Bạn sẽ nói lời tạm biệt với ai đó mà bạn thích nói chuyện như thế nào? Bạn thường nói gì?\"}",
      text: "Excellent, Nhung! That's a great way to express your thoughts. Now, let's wrap up our conversation. How would you say goodbye to someone you enjoyed talking to? What do you usually say?",
      translation: "Tuyệt vời, Nhung! Đó là một cách tuyệt vời để diễn đạt suy nghĩ của bạn. Bây giờ, hãy kết thúc cuộc trò chuyện của chúng ta. Bạn sẽ nói lời tạm biệt với ai đó mà bạn thích nói chuyện như thế nào? Bạn thường nói gì?"
    },
    // {
    //   id: 1742130569140, 
    //   isUser: true, 
    //   text: "See you later, have a nice day!"
    // },
    // {
    //   id: 1742130571421, 
    //   isUser: false, 
    //   progress: 100, 
    //   rawContent: "{\"answer\": \"Perfect! That's a lovely way to say goodbye. Thank you for sharing, Nhung! It was nice to talk with you today. Goodbye, and I hope to meet you again soon!\", \"progress\": 100, \"translation\": \"Hoàn hảo! Đó là một cách tuyệt vời để tạm biệt. Cảm ơn bạn đã chia sẻ, Nhung! Thật vui khi nói chuyện với bạn hôm nay. Tạm biệt, và tôi hy vọng sẽ gặp bạn lại sớm!\"}",
    //   text: "Perfect! That's a lovely way to say goodbye. Thank you for sharing, Nhung! It was nice to talk with you today. Goodbye, and I hope to meet you again soon!",
    //   translation: "Hoàn hảo! Đó là một cách tuyệt vời để tạm biệt. Cảm ơn bạn đã chia sẻ, Nhung! Thật vui khi nói chuyện với bạn hôm nay. Tạm biệt, và tôi hy vọng sẽ gặp bạn lại sớm!"
    // }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  
  const { playMessageAudio } = useTextToSpeech();

  // Log all messages when the lesson is completed
  useEffect(() => {
    const lastAIMessage = [...messages].reverse().find(msg => !msg.isUser);
    if (lastAIMessage && typeof lastAIMessage.progress === 'number' && lastAIMessage.progress >= 100) {
      console.log("All messages:", messages);
    }
  }, [messages]);
  
  // Fetch entrance conversation prompt when component mounts
  useEffect(() => {
    const fetchEntrancePrompt = async () => {
      try {
        setIsLoadingPrompt(true);
        const account = useLocalUserStore.getState().getAccount();
        const data = await getEntranceConversationPrompt(account);
        setSystemPrompt(data);
      } catch (error) {
        console.error("Error fetching entrance prompt:", error);
      } finally {
        setIsLoadingPrompt(false);
      }
    };
    
    fetchEntrancePrompt();
  }, []);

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

    // Comment out the original code for testing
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
      await playMessageAudio(errorMsg);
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