import { useState, useEffect } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import { Message } from '@/types';
import { convertOpenAIResponseToMessage, sendChatMessage } from '@/services/chatServices';
import { getConversationScriptAsPrompt, getConversationById, getRolePlayConversationScript, updateConversation } from '@/services/conversationServices';
import { addInteraction, addSingleInteraction, getInteractions } from '@/services/interactionServices';

export default function useChat(conversationId: string, initialProgress: number) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  const [isChangingStep, setIsChangingStep] = useState(false);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  const [progress, setProgress] = useState(initialProgress);
  const [currentStep, setCurrentStep] = useState<number | undefined>(1);
  const [sentenceStructures, setSentenceStructure] = useState<string | null>(null);
  const [rawResponses, setRawResponses] = useState<string[]>([]);
  
  // Save interactions to database
  const saveInteractions = async (messages: Message[], conversationId: string, progress: number) => {
    if (!conversationId) return;
    
    try {
      const interactionsToSave = messages.map(message => ({
        message: message.message,
        role: message.role
      }));
      
      await addInteraction({
        conversationScriptId: conversationId,
        progress: progress,
        interactions: interactionsToSave
      });
      console.log(`[useChat] ${interactionsToSave.length} interactions saved to database`);
    } catch (error) {
      console.error("[useChat] Error saving interactions to database:", error);
    }
  };
  
  // Fetch conversation script data when component mounts
  useEffect(() => {
    const fetchConversationData = async () => {
      if (conversationId) {
        try {
          console.log(`[useChat] Fetching conversation script for ID: ${conversationId}`);
          const response = await getConversationById(conversationId);
          const conversationScript = response.data;
          
          // Set currentStep and sentenceStructures from the conversation script
          setCurrentStep(conversationScript.currentStep);
          setSentenceStructure(conversationScript.sentenceStructures ?? null);
          setRawResponses(conversationScript.raw_response ?? []);
          
          console.log(`[useChat] Loaded conversation data - Step: ${conversationScript.currentStep}, Sentence Structures: ${conversationScript.sentenceStructures}, Raw Responses: ${conversationScript.raw_response && conversationScript.raw_response.length > 0 ? 'Available' : 'None'}`);
          
          // Fetch conversation interaction history
          try {
            const interactionsResponse = await getInteractions(conversationId);
            const interactions = interactionsResponse.data;
            
            // Convert interactions to Message objects
            if (interactions && interactions.length > 0) {
              console.log(`[useChat] Loaded ${interactions.length} interactions from history`);
              
              const historyMessages = interactions.map(interaction => ({
                id: interaction.id,
                message: interaction.message,
                role: interaction.role
              }));
              
              // Set messages state with history
              setMessages(historyMessages);
            }
          } catch (error) {
            console.error("[useChat] Error fetching interaction history:", error);
          }
          
          // Now that we have the current step, fetch the appropriate system prompt
          try {
            setIsLoadingPrompt(true);
            let newPrompt = null;
            
            if (conversationScript.currentStep === 3) {
              // For step 3, fetch role play conversation script if sentenceStructures is available
              if (conversationScript.sentenceStructures) {
                console.log(`[useChat] Step 3: Fetching role play script with sentenceStructures: ${conversationScript.sentenceStructures}`);
                const rolePlayPrompt = await getRolePlayConversationScript(conversationId, conversationScript.sentenceStructures);
                newPrompt = rolePlayPrompt.data;
                console.log("[useChat] Role play prompt loaded");
              } else {
                console.log("[useChat] Cannot fetch role play script - sentenceStructures is null");
              }
            } else {
              // For step 1 and 2, use the regular conversation script
              console.log(`[useChat] Step ${conversationScript.currentStep}: Fetching conversation script`);
              const conversationSystemPrompt = await getConversationScriptAsPrompt(conversationId);
              const {firstPrompt, secondPrompt} = conversationSystemPrompt.data;
              
              // Set system prompt based on current step
              if (conversationScript.currentStep === 1) {
                newPrompt = firstPrompt;
                console.log("[useChat] First prompt loaded");
              } else if (conversationScript.currentStep === 2) {
                newPrompt = secondPrompt;
                console.log("[useChat] Second prompt loaded");
              }
            }
            
            // Only update if we have a new prompt
            if (newPrompt) {
              console.log("[useChat] Setting new system prompt");
              setSystemPrompt(newPrompt);
            }
          } catch (error) {
            console.error("[useChat] Error fetching prompt:", error);
          } finally {
            setIsLoadingPrompt(false);
          }
          
        } catch (error) {
          console.error("[useChat] Error fetching conversation script data:", error);
        }
      }
    };
    
    fetchConversationData();
  }, [conversationId]);

  // Update system prompt when step changes DURING conversation (not initial load)
  useEffect(() => {
    if (conversationId && currentStep) {
      // Skip if still in initial loading to avoid duplicate calls
      if (isLoadingPrompt) return;
      
      const updateSystemPrompt = async () => {
        try {
          // Only refetch if we already have system prompt set (to avoid duplicate initial fetch)
          if (systemPrompt) {
            // Set step changing state instead of isLoadingPrompt
            setIsChangingStep(true);
            
            let newPrompt = null;
            
            if (currentStep === 3) {
              // For step 3, fetch role play conversation script
              if (sentenceStructures) {
                const rolePlayPrompt = await getRolePlayConversationScript(conversationId, sentenceStructures);
                newPrompt = rolePlayPrompt.data;
              }
            } else {
              // For step 1 and 2, use the regular conversation script
              const conversationSystemPrompt = await getConversationScriptAsPrompt(conversationId);
              const {firstPrompt, secondPrompt} = conversationSystemPrompt.data;
              
              if (currentStep === 1) {
                newPrompt = firstPrompt;
              } else if (currentStep === 2) {
                newPrompt = secondPrompt;
              }
            }
            
            // Only update state if we have a new prompt that's different from the current one
            if (newPrompt && newPrompt !== systemPrompt) {
              console.log(`[useChat] Updating system prompt for step ${currentStep}`);
              setSystemPrompt(newPrompt);
            }
            
            // Reset step changing state
            setIsChangingStep(false);
          }
        } catch (error) {
          console.error("Error updating prompt for step change:", error);
          setIsChangingStep(false);
        }
      };
      
      updateSystemPrompt();
    }
  }, [currentStep]);

  // Fetch first message after systemPrompt is set
  useEffect(() => {
    const fetchFirstMessage = async () => {
      // Only fetch first message if systemPrompt is set and no messages yet
      if (systemPrompt && messages.length === 0) {
        try {
          setIsLoadingPrompt(true);
          const firstMessage = await fetchChatResponse([]);
          
          // Convert response to messages
          const aiMessages = convertOpenAIResponseToMessage(firstMessage.parsedResponse, conversationId);
          
          if (aiMessages && aiMessages.length > 0) {
            await saveInteractions(aiMessages, conversationId, progress);
          }
        } catch (error) {
          console.error("Error fetching first message:", error);
        } finally {
          setIsLoadingPrompt(false);
        }
      }
    };
    
    fetchFirstMessage();
  }, [systemPrompt]);

  async function fetchChatResponse(messageHistory: Message[]) {
    const apiKey = useAPIKeyStore.getState().apiKey;
    console.log(`[useChat] Sending chat message. History length: ${messageHistory.length}, Current step: ${currentStep}`);
    const responseContent = await sendChatMessage(messageHistory, apiKey, systemPrompt);
    console.log(`[useChat] Received response: ${responseContent.substring(0, 100)}...`);
    
    // Store raw response in state
    setRawResponses(prev => [...prev, responseContent]);

    try {
      const parsedResponse = JSON.parse(responseContent);
      console.log("[useChat] Parsed response:", parsedResponse);
      
      // Check for step transitions in the response
      if (currentStep === 1 && parsedResponse.next_step === true) {
        // When step 1 is completed and next_step is true, move to step 2
        console.log("[useChat] Moving from step 1 to step 2");
        setCurrentStep(2);
      } else if (currentStep === 2) {
        // For step 2, check for sentence_structure and update state by concatenating
        if (parsedResponse.sentences_structure) {
          const newSentenceStructure = parsedResponse.sentences_structure;
          console.log(`[useChat] Received new sentence structure: ${newSentenceStructure}`);
          
          // Concatenate with previous value if it exists
          setSentenceStructure(prevValue => {
            const combinedValue = prevValue ? `${prevValue}, ${newSentenceStructure}` : newSentenceStructure;
            console.log(`[useChat] Updated sentence structure: ${combinedValue}`);
            return combinedValue;
          });
        }
        
        // When step 2 is completed and next_step is true, move to step 3
        if (parsedResponse.next_step === true) {
          console.log("[useChat] Moving from step 2 to step 3");
          setCurrentStep(3);
        }
      }
      
      return { parsedResponse, responseContent };
    } catch (error) {
      console.error('[useChat] Error parsing response:', error);
      const fallbackResponse = {
        answer: ["Sorry, there was an error processing your request."],
        progress: progress,
      };
      return { 
        parsedResponse: fallbackResponse, 
        responseContent: JSON.stringify(fallbackResponse) 
      };
    }
  }

  const sendMessage = async (message: string) => {
    if (!message.trim() || isLessonCompleted || isChangingStep) return;
    
    try {
      setIsLoading(true);
      console.log(`[useChat] Sending message: "${message}"`);
      
      // Add user message using addSingleInteraction
      const {data: userInteraction} = await addSingleInteraction({
        conversationScriptId: conversationId,
        message: message,
        role: "LEARNER"
      });
      
      // Create user message from the returned interaction
      const userMessage: Message = {
        message: userInteraction.message,
        role: userInteraction.role,
        id: userInteraction.id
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
            role: "TEACHER"  // Using type assertion as RAW_RESPONSE is not part of the standard role types
          });
        }
        
        // Add user message if available
        if (i < userMessages.length) {
          allMessages.push(userMessages[i]);
        }
      }
      
      // Add the current user message at the end
      allMessages.push(userMessage);
      console.log("[useChat] All messages prepared for API call:", allMessages);
      
      // Call API to get response and parse it
      const { parsedResponse } = await fetchChatResponse(allMessages);
      
      // Calculate the new progress value
      const newProgress = parsedResponse.progress !== undefined ? 
        Math.max(progress, parsedResponse.progress) : progress;
      
      // Update progress state
      setProgress(newProgress);
      console.log(`[useChat] Progress updated: ${newProgress}%`);
      
      // Convert the response to messages
      const aiMessages = convertOpenAIResponseToMessage(parsedResponse, conversationId);
      console.log(`[useChat] Received ${aiMessages.length} AI messages`);
      
      // Save AI responses to the database
      await saveInteractions(aiMessages, conversationId, newProgress);
      
      // Check if lesson is completed based on progress
      if (newProgress >= 100) {
        console.log("[useChat] Lesson completed!");
        setIsLessonCompleted(true);
      }
    } catch (error) {
      console.error('[useChat] Error sending message:', error);
      
      // Handle error
      const errorMessage = "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.";
      
      const errorMsg: Message = {
        message: errorMessage,
        role: 'TEACHER'
      };
      
      setMessages(prev => [...prev, errorMsg]);
      
    } finally {
      setIsLoading(false);
    }
  };

  // Update conversation in database when step, sentenceStructures, or rawResponses change
  useEffect(() => {
    const updateConversationInDB = async () => {
      // Only update if there's a valid conversationId
      if (conversationId && currentStep) {
        try {
          console.log(`[useChat] Updating conversation in DB - Step: ${currentStep}, Sentence Structures: ${sentenceStructures}, Raw Responses: ${rawResponses.length > 0 ? 'Available' : 'None'}`);
          
          // Prepare update data with only the fields that are defined
          const updateData: { currentStep?: number; sentenceStructures?: string; raw_response?: string[] } = {};
          
          if (currentStep) {
            updateData.currentStep = currentStep;
          }
          
          if (sentenceStructures) {
            updateData.sentenceStructures = sentenceStructures;
          }
          
          if (rawResponses.length > 0) {
            updateData.raw_response = rawResponses;
          }
          
          // Only call the API if we have data to update
          if (Object.keys(updateData).length > 0) {
            await updateConversation(conversationId, updateData);
            console.log("[useChat] Conversation updated successfully in database");
          }
        } catch (error) {
          console.error("[useChat] Error updating conversation in database:", error);
        }
      }
    };
    
    updateConversationInDB();
  }, [currentStep, sentenceStructures, rawResponses]);

  return {
    messages,
    setMessages,
    isLoading,
    showTextInput,
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt,
    isChangingStep,
    progress,
    setProgress,
    currentStep,
    sentenceStructures
  };
}