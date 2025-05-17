import { useState } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import { evaluateEnglishLevel, handleLevelUp } from '@/services/chatServices';
import { EvaluationMessage } from '@/types';
import useLocalUserStore from '@/store/LocalUserStore';
interface EnglishLevel {
  level: string;
  rationale: string;
}

export default function useEnglishEvaluation() {
  const [englishLevel, setEnglishLevel] = useState<EnglishLevel | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isLevelingUp, setIsLevelingUp] = useState(false);

  const evaluateEnglishProficiency = async (messages: EvaluationMessage[]) => {
    try {
      setIsEvaluating(true);
      const apiKey = useAPIKeyStore.getState().apiKey;
      
      console.log('Evaluating messages:', messages);
      
      const evaluation = await evaluateEnglishLevel(messages, apiKey);
      setEnglishLevel(evaluation);
      return evaluation;
    } catch (error) {
      console.error('Error evaluating English level:', error);
      return null;
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleAssessmentLevelUp = async (messages: EvaluationMessage[]) => {
    try {
      setIsLevelingUp(true);
      const apiKey = useAPIKeyStore.getState().apiKey;
      const user = useLocalUserStore.getState().getAccount();

      const result = await handleLevelUp(messages, apiKey, user.profile?.level || "");
      return result;
    } catch (error) {
      console.error('Error handling level up:', error);
      return null;
    } finally {
      setIsLevelingUp(false);
    }

  }

  return {
    englishLevel,
    isEvaluating,
    isLevelingUp,
    evaluateEnglishProficiency,
    handleAssessmentLevelUp
  };
} 