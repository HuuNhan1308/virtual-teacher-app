import { useState, useRef, useEffect } from 'react';
import { ScrollView } from 'react-native';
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
    // {
    //   id: 1741427151605,
    //   isUser: true,
    //   text: "Hello?"
    // },
    // {
    //   id: 1741427154651,
    //   isUser: false,
    //   progress: 0,
    //   text: "Hello Nhan! It's wonderful to meet you today. Our topic for discussion is how to introduce yourself. Have you ever had to introduce yourself in a new situation? How did it go?",
    //   translation: "Xin chào Nhan! Thật tuyệt vời khi gặp bạn hôm nay. Chủ đề của chúng ta hôm nay là cách giới thiệu bản thân. Bạn đã bao giờ phải giới thiệu bản thân trong một tình huống mới chưa? Nó diễn ra như thế nào?"
    // },
    // {
    //   id: 1741427179530,
    //   isUser: true,
    //   text: "My name is Nhung."
    // },
    // {
    //   id: 1741427181240,
    //   isUser: false,
    //   progress: 10,
    //   text: "Oh, that's a nice name, but I think you meant to say, \"My name is Nhan.\" Can you try that? \"Hello, my name is Nhan.\"",
    //   translation: "Ôi, đó là một cái tên đẹp, nhưng tôi nghĩ bạn có nghĩa là nói, \"Tên tôi là Nhan.\" Bạn có thể thử lại không? \"Xin chào, tên tôi là Nhan.\""
    // },
    // {
    //   id: 1741427196219,
    //   isUser: true,
    //   text: "Hello, my name is Nhan."
    // },
    // {
    //   id: 1741427198426,
    //   isUser: false,
    //   progress: 20,
    //   text: "Great job, Nhan! Now let's continue. How old are you? It's easy to share your age!",
    //   translation: "Làm tốt lắm, Nhan! Giờ hãy tiếp tục. Bạn bao nhiêu tuổi? Thật dễ để chia sẻ tuổi của bạn!"
    // },
    // {
    //   id: 1741427240045,
    //   isUser: true,
    //   text: "I am 22 years old."
    // },
    // {
    //   id: 1741427241366,
    //   isUser: false,
    //   progress: 30,
    //   text: "Well done, Nhan! Now, can you tell me what city you live in?",
    //   translation: "Làm tốt lắm, Nhan! Bây giờ, bạn có thể cho tôi biết bạn sống ở thành phố nào không?"
    // },
    // {
    //   id: 1741427295467,
    //   isUser: true,
    //   text: "I live in Vietnam."
    // },
    // {
    //   id: 1741427297592,
    //   isUser: false,
    //   progress: 40,
    //   text: "Nice try, Nhan! You can say, \"I live in Hanoi,\" if you're from there. What about you? What hobbies do you like to do?",
    //   translation: "Bạn đã cố gắng tốt! Bạn có thể nói, \"Tôi sống ở Hà Nội,\" nếu bạn đến từ đó. Còn bạn, sở thích của bạn là gì?"
    // },
    // {
    //   id: 1741427320273,
    //   isUser: true,
    //   text: "I like technology."
    // },
    // {
    //   id: 1741427322085,
    //   isUser: false,
    //   progress: 50,
    //   text: "That's great, Nhan! You can say, \"My hobby is technology,\" or \"I enjoy technology.\" Do you have any other hobbies, like art or literature?",
    //   translation: "Thật tuyệt vời, Nhan! Bạn có thể nói, \"Sở thích của tôi là công nghệ,\" hoặc \"Tôi thích công nghệ.\" Bạn có sở thích nào khác không, như nghệ thuật hoặc văn học?"
    // },
    // {
    //   id: 1741427342353,
    //   isUser: true,
    //   text: "Yes, I am. I like Mathematics."
    // },
    // {
    //   id: 1741427345341,
    //   isUser: false,
    //   progress: 60,
    //   text: "That's interesting, Nhan! You can say, \"I like Mathematics\" or \"My hobby is Mathematics.\" Now, if someone asks, \"What do you do?\" You could say, \"I am a student.\" Can you try that?",
    //   translation: "Điều đó thật thú vị, Nhan! Bạn có thể nói, \"Tôi thích Toán học\" hoặc \"Sở thích của tôi là Toán học.\" Bây giờ, nếu ai đó hỏi, \"Bạn làm gì?\" Bạn có thể nói, \"Tôi là sinh viên.\" Bạn có thể thử không?"
    // },
    // {
    //   id: 1741427365395,
    //   isUser: true,
    //   text: "I am a student."
    // },
    // {
    //   id: 1741427367071,
    //   isUser: false,
    //   progress: 70,
    //   text: "Excellent, Nhan! Now let's practice saying, \"Nice to meet you!\" Can you say that?",
    //   translation: "Tuyệt vời, Nhan! Bây giờ chúng ta hãy thực hành nói, \"Rất vui được gặp bạn!\" Bạn có thể nói điều đó không?"
    // },
    // {
    //   id: 1741427380594,
    //   isUser: true,
    //   text: "Nice to meet you."
    // },
    // {
    //   id: 1741427382654,
    //   isUser: false,
    //   progress: 80,
    //   text: "Fantastic, Nhan! You've done really well. As we wrap up our conversation, it's polite to say something like, \"It was nice meeting you!\" Would you like to give that a try?",
    //   translation: "Tuyệt vời, Nhan! Bạn đã làm rất tốt. Khi kết thúc cuộc trò chuyện, thật lịch sự khi nói một điều gì đó như, \"Thật vui khi gặp bạn!\" Bạn có muốn thử không?"
    // },
    // {
    //   id: 1741427403899,
    //   isUser: true,
    //   text: "It was nice meeting you"
    // },
    // {
    //   id: 1741427406137,
    //   isUser: false,
    //   progress: 90,
    //   text: "Perfect, Nhan! You did an excellent job today. Thank you for this lovely conversation! Do you have any questions about what we've discussed or anything else?",
    //   translation: "Hoàn hảo, Nhan! Bạn đã làm rất tốt hôm nay. Cảm ơn bạn vì cuộc trò chuyện tuyệt vời này! Bạn có câu hỏi nào về những gì chúng ta đã thảo luận hoặc điều gì khác không?"
    // },
    // {
    //   id: 1741427422362,
    //   isUser: true,
    //   text: "No, I don't have"
    // },
    // {
    //   id: 1741427424211,
    //   isUser: false,
    //   progress: 100,
    //   text: "That's okay! Thank you for joining me today, Nhan. Keep practicing your English! Have a great day!",
    //   translation: "Không sao cả! Cảm ơn bạn đã tham gia cùng tôi hôm nay, Nhan. Hãy tiếp tục luyện tập tiếng Anh của bạn! Chúc bạn có một ngày tuyệt vời!"
    // }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  
  const { playMessageAudio } = useTextToSpeech();
  const scrollViewRef = useRef<ScrollView>(null);
  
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

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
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
    inputMessage,
    setInputMessage,
    isLoading,
    showTextInput,
    setShowTextInput,
    scrollViewRef,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt
  };
} 