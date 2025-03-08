import { useState } from 'react';
import useAPIKeyStore from '@/store/APIKeyStore';
import { evaluateEnglishLevel} from '@/services/chatServices';
import { EvaluationMessage } from '@/types';

interface EnglishLevel {
  level: string;
  rationale: string;
}

export default function useEnglishEvaluation() {
  const [englishLevel, setEnglishLevel] = useState<EnglishLevel | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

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

  return {
    englishLevel,
    isEvaluating,
    evaluateEnglishProficiency
  };
} 