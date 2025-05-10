import { useState, useRef, useEffect } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { Message, OpenAIResponse, InteractionRequestModel, Interaction } from '@/types';
import { sendChatMessage } from '@/services/chatServices';
import { getEntranceConversationPrompt } from '@/services/teacherServices';
import { getConversationScriptAsPrompt } from '@/services/conversationServices';
import useTextToSpeech from './useTextToSpeech';
import { addInteraction, getInteractions } from '@/services/interactionServices';

export default function useChat(conversationId: string, initialProgress: number) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  const [progress, setProgress] = useState(initialProgress);
  const [hasHistoricalMessages, setHasHistoricalMessages] = useState(false);
  
  const { playMessageAudio } = useTextToSpeech();
  
  // Function to handle adding interactions to database
  const handleAddInteractions = (interactions: InteractionRequestModel[]) => {
    if (!conversationId || conversationId === 'ENTRANCE_TEST' || interactions.length === 0) return;
    
    // Call the API asynchronously - we don't await this to avoid blocking
    console.log("Adding interactions:", interactions);
    addInteraction(interactions).catch(err => 
      console.error(`Error saving interactions:`, err)
    );
  };

  // Function to convert Interaction[] to Message[]
  const convertInteractionsToMessages = (interactions: Interaction[]): Message[] => {
    return interactions.map(interaction => ({
      id: Date.now() + Math.random(), // Generate a unique ID
      text: interaction.message,
      isUser: interaction.role === 'LEARNER',
      // Progress is not in the Interaction type, we'll need to cast it if it exists
      ...(interaction.role === 'TEACHER' && (interaction as any).progress !== undefined && { 
        progress: (interaction as any).progress 
      })
    }));
  };
  
  // Fetch conversation prompt when component mounts
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        setIsLoadingPrompt(true);
        
        let promptData;
        let hasHistoricalMessages = false;
        
        // Check if it's an entrance test or a specific conversation
        if (conversationId === 'ENTRANCE_TEST') {
          // Fetch entrance test prompt
          const account = useLocalUserStore.getState().getAccount();
          promptData = await getEntranceConversationPrompt(account);
        } else if (conversationId) {
          // Fetch specific conversation prompt
          promptData = await getConversationScriptAsPrompt(conversationId);
          
          // For all regular conversations, try to fetch previous interactions first
          try {
            const interactionsResponse = await getInteractions(conversationId);
            if (interactionsResponse.data && interactionsResponse.data.length > 0) {
              // Convert interactions to messages
              const previousMessages = convertInteractionsToMessages(interactionsResponse.data);
              
              // If initialProgress is provided, update the last AI message
              if (initialProgress > 0) {
                console.log("Using initial progress:", initialProgress);
                
                // Update the last AI message with initialProgress
                const lastAIMessageIndex = [...previousMessages].reverse().findIndex(msg => !msg.isUser);
                if (lastAIMessageIndex !== -1) {
                  const reverseIndex = lastAIMessageIndex;
                  const actualIndex = previousMessages.length - 1 - reverseIndex;
                  previousMessages[actualIndex] = {
                    ...previousMessages[actualIndex],
                    progress: initialProgress
                  };
                  
                  // Set the progress state
                  setProgress(initialProgress);
                  
                  // If initialProgress >= 100, mark lesson as completed
                  if (initialProgress >= 100) {
                    setIsLessonCompleted(true);
                  }
                }
              } else {
                // Check if lesson is completed based on last AI message progress
                const lastTeacherInteraction = [...interactionsResponse.data]
                  .reverse()
                  .find(interaction => interaction.role === 'TEACHER');
                  
                if (lastTeacherInteraction && 'progress' in lastTeacherInteraction && 
                    typeof (lastTeacherInteraction as any).progress === 'number' && 
                    (lastTeacherInteraction as any).progress >= 100) {
                  setIsLessonCompleted(true);
                }
                
                // Get progress from last message if available
                const lastAIMessage = [...previousMessages].reverse().find(msg => !msg.isUser);
                if (lastAIMessage && typeof lastAIMessage.progress === 'number') {
                  setProgress(lastAIMessage.progress);
                }
              }
              
              // Set messages with updated progress
              setMessages(previousMessages);
              hasHistoricalMessages = previousMessages.length > 0;
              console.log("Found historical messages:", hasHistoricalMessages);
            }
          } catch (error) {
            console.error("Error fetching previous interactions:", error);
          }
        } else {
          throw new Error("No conversation ID provided");
        }
        
        setSystemPrompt(promptData.data);
        
        // Store the flag in component state to prevent fetchFirstMessage from running
        if (hasHistoricalMessages) {
          console.log("Setting has historical flag to prevent fetchFirstMessage");
          setHasHistoricalMessages(true);
        }
        
      } catch (error) {
        console.error("Error fetching prompt:", error);
      } finally {
        setIsLoadingPrompt(false);
      }
    };
    
    fetchPrompt();
  }, [conversationId, initialProgress]);

  // Separate useEffect to handle fetching the first message after systemPrompt is set
  useEffect(() => {
    const fetchFirstMessage = async () => {
      // Only fetch first message if there are no historical messages and systemPrompt is set
      if (systemPrompt && messages.length === 0 && !hasHistoricalMessages) {
        console.log("Fetching first message since no historical messages found");
        try {
          setIsLoadingPrompt(true);
          const firstMessage = await fetchChatResponse([]);
          
          // Add the first AI message
          const aiMessage: Message = {
            id: Date.now(),
            text: firstMessage.parsedResponse.answer,
            translation: firstMessage.parsedResponse.translation,
            progress: initialProgress !== undefined ? initialProgress : firstMessage.parsedResponse.progress,
            rawContent: firstMessage.responseContent,
            isUser: false
          };
          
          setMessages([aiMessage]);
          
          // If initialProgress is provided and it's >= 100, mark lesson as completed
          if (initialProgress !== undefined && initialProgress >= 100) {
            setIsLessonCompleted(true);
          }
          
          // Add the first AI message to interactions
          if (conversationId && conversationId !== 'ENTRANCE_TEST') {
            const teacherInteraction: InteractionRequestModel = {
              conversationScriptId: conversationId,
              message: firstMessage.parsedResponse.answer,
              role: 'TEACHER',
              progress: initialProgress !== undefined ? initialProgress : (firstMessage.parsedResponse.progress || 0)
            };
            
            handleAddInteractions([teacherInteraction]);
          }
          playMessageAudio(aiMessage);
        } catch (error) {
          console.error("Error fetching first message:", error);
        } finally {
          setIsLoadingPrompt(false);
        }
      } else {
        console.log("Skipping first message fetch because:", 
          !systemPrompt ? "no system prompt" : 
          messages.length > 0 ? "already have messages" : 
          "has historical messages flag is set");
      }
    };
    
    fetchFirstMessage();
  }, [systemPrompt, hasHistoricalMessages]);

  // Also add playback logic when we receive historical messages
  useEffect(() => {
    if (messages.length > 0 && !isLoadingPrompt) {
      // Find the last AI message from the historical messages
      const lastAIMessage = [...messages].reverse().find(msg => !msg.isUser);
      
      if (lastAIMessage) {
        // Only play audio if we had just loaded the messages (not during user interactions)
        if (hasHistoricalMessages) {
          // Play audio for the message after a short delay to ensure UI is ready
          setTimeout(() => {
            playMessageAudio(lastAIMessage);
          }, 500);
          
          // Reset the flag to avoid replaying on subsequent renders
          setHasHistoricalMessages(false);
        }
      }
    }
  }, [messages, isLoadingPrompt]);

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
    const responseContent = await sendChatMessage(messageHistory, apiKey, systemPrompt);
    console.log("Response content:", responseContent);
    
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
      
      // Calculate the new progress value
      const newProgress = parsedResponse.progress !== undefined ? 
        Math.max(progress, parsedResponse.progress) : progress;
      
      // Update progress state
      setProgress(newProgress);
      
      // Add response to message list
      const aiMessage: Message = {
        id: Date.now() + 1,
        text: parsedResponse.answer,
        translation: parsedResponse.translation,
        progress: newProgress, // Use the calculated progress
        rawContent: responseContent,
        isUser: false
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Call the callback if provided
      if (onMessageReceived) {
        await onMessageReceived(aiMessage);
      }
      
      // Create AI interaction
      if (conversationId && conversationId !== 'ENTRANCE_TEST') {
        // Get last AI message's progress for user interaction
        const lastAIMessage = [...messages].reverse().find(msg => !msg.isUser);
        const lastProgress = lastAIMessage?.progress || 0;

        // Create user interaction
        const userInteraction: InteractionRequestModel = {
          conversationScriptId: conversationId || '',
          message: text,
          role: 'LEARNER',
          progress: lastProgress
        };
        
        // Create AI interaction
        const aiInteraction: InteractionRequestModel = {
          conversationScriptId: conversationId,
          message: parsedResponse.answer,
          role: 'TEACHER',
          progress: newProgress // Use the calculated progress
        };
        
        // Call the API to save AI interaction
        handleAddInteractions([userInteraction, aiInteraction]);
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
    isLoadingPrompt,
    progress,
    setProgress
  };
} 