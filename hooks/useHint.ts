import { useState } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import { Message } from '@/types';
import { getResponseHint, translateText } from '@/services/chatServices';

export default function useHint() {
  const [currentHint, setCurrentHint] = useState<{
    hint: string;
    exampleResponse?: string;
  } | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [showHint, setShowHint] = useState(false);
  
  // Translation state
  const [translatedHint, setTranslatedHint] = useState<{
    hint: string;
    exampleResponse?: string;
  } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  
  // Cache for previous hint request
  const [cachedHint, setCachedHint] = useState<{
    hint: string;
    exampleResponse?: string;
  } | null>(null);
  const [cachedMessages, setCachedMessages] = useState<Message[]>([]);
  const [cachedContext, setCachedContext] = useState<string>('');

  // Function to compare if messages have changed
  const messagesHaveChanged = (currentMessages: Message[], previousMessages: Message[], currentContext: string, previousContext: string): boolean => {
    // Check if context has changed
    if (currentContext !== previousContext) {
      return true;
    }
    
    // Check if message count has changed
    if (currentMessages.length !== previousMessages.length) {
      return true;
    }
    
    // Check if any message content or role has changed
    for (let i = 0; i < currentMessages.length; i++) {
      if (
        currentMessages[i].message !== previousMessages[i].message ||
        currentMessages[i].role !== previousMessages[i].role
      ) {
        return true;
      }
    }
    
    return false;
  };

  const getHint = async (messages: Message[], context: string = '') => {
    if (messages.length === 0) {
      return;
    }

    // Check if we can use cached hint
    if (
      cachedHint && 
      !messagesHaveChanged(messages, cachedMessages, context, cachedContext)
    ) {
      console.log('[useHint] Using cached hint - no changes detected');
      setCurrentHint(cachedHint);
      setShowHint(true);
      // Clear translation state for new hint display
      setTranslatedHint(null);
      setShowTranslation(false);
      return;
    }

    try {
      setIsLoadingHint(true);
      console.log('[useHint] Generating new hint - changes detected or no cache');
      const apiKey = useAPIKeyStore.getState().apiKey;

      const hintResponse = await getResponseHint(messages, apiKey, context);
      
      // Cache the new hint and messages
      setCachedHint(hintResponse);
      setCachedMessages([...messages]); // Create a copy to avoid reference issues
      setCachedContext(context);
      
      setCurrentHint(hintResponse);
      setShowHint(true);
      // Clear translation state for new hint
      setTranslatedHint(null);
      setShowTranslation(false);
    } catch (error) {
      console.error('[useHint] Error getting hint:', error);
      // Set fallback hint
      const fallbackHint = {
        hint: "Think about what the teacher just said and try to respond naturally. Don't worry about making mistakes!",
        exampleResponse: "That's interesting! Could you tell me more about that?"
      };
      
      // Cache the fallback hint as well
      setCachedHint(fallbackHint);
      setCachedMessages([...messages]);
      setCachedContext(context);
      
      setCurrentHint(fallbackHint);
      setShowHint(true);
      // Clear translation state for fallback hint
      setTranslatedHint(null);
      setShowTranslation(false);
    } finally {
      setIsLoadingHint(false);
    }
  };

  const translateHint = async () => {
    if (!currentHint || isTranslating) {
      return;
    }

    try {
      setIsTranslating(true);
      const apiKey = useAPIKeyStore.getState().apiKey;

      // Translate the hint
      const translatedHintText = await translateText(currentHint.hint, apiKey);
      
      // Translate example response if it exists
      let translatedExampleResponse: string | undefined;
      if (currentHint.exampleResponse) {
        translatedExampleResponse = await translateText(currentHint.exampleResponse, apiKey);
      }

      const translatedContent = {
        hint: translatedHintText,
        exampleResponse: translatedExampleResponse
      };

      setTranslatedHint(translatedContent);
      setShowTranslation(true);
      
    } catch (error) {
      console.error('[useHint] Error translating hint:', error);
      // Set fallback translation
      setTranslatedHint({
        hint: "Hãy cố gắng trả lời một cách tự nhiên để tiếp tục cuộc trò chuyện!",
        exampleResponse: currentHint.exampleResponse ? "Thật thú vị! Bạn có thể kể thêm về điều đó không?" : undefined
      });
      setShowTranslation(true);
    } finally {
      setIsTranslating(false);
    }
  };

  const closeHint = () => {
    setShowHint(false);
    setCurrentHint(null);
    // Clear translation state when closing hint
    setTranslatedHint(null);
    setShowTranslation(false);
  };

  const clearHintCache = () => {
    setCachedHint(null);
    setCachedMessages([]);
    setCachedContext('');
    // Clear translation state when clearing cache
    setTranslatedHint(null);
    setShowTranslation(false);
    console.log('[useHint] Cache cleared');
  };

  return {
    currentHint,
    isLoadingHint,
    showHint,
    getHint,
    closeHint,
    clearHintCache,
    // Translation functions
    translatedHint,
    isTranslating,
    showTranslation,
    translateHint,
    setShowTranslation
  };
} 