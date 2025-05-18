import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Message as MessageType } from '@/types';
import { translateText } from '@/services/chatServices';
import useAPIKeyStore from '@/store/APIKeyStore';

interface MessageProps {
  message: MessageType;
  onPlay?: (message: MessageType) => void;
  onStop?: () => void;
  isPlaying?: boolean;
}

export default function Message({ 
  message, 
  onPlay, 
  onStop, 
  isPlaying,
}: MessageProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | undefined>(message.translation);
  const [isTranslating, setIsTranslating] = useState(false);
  const isUser = message.role === 'LEARNER';

  useEffect(() => {
    // Update translated text when message changes
    setTranslatedText(message.translation);
  }, [message]);

  const toggleTranslation = async () => {
    // If there's no translation, simulate one (this would be replaced with actual API call in production)
    if (!translatedText && !isUser) {
      setIsTranslating(true);
      
      const apiKey = useAPIKeyStore.getState().apiKey;
      const translatedText = await translateText(message.message, apiKey);
      setTranslatedText(translatedText || "");
      setIsTranslating(false);
    }
    setShowTranslation(!showTranslation);
  };

  const handlePlayStop = () => {
    if (isPlaying && onStop) {
      onStop();
    } else if (onPlay) {
      onPlay(message);
    }
  };

  return (
    <View className={`flex-row items-start my-1 px-4 ${isUser ? 'self-end' : 'self-start'}`}>
      <View 
        className={`rounded-2xl p-2.5 shadow-md ${
          isUser 
            ? 'bg-blue-500 rounded-tr-none shadow-blue-400/50' 
            : 'bg-gray-100 rounded-tl-none shadow-gray-300/50'
        }`}
        style={{
          elevation: 3,
          maxWidth: '80%',
          alignSelf: 'flex-start',
        }}
      >
        <Text className={`text-base leading-5 ${
          isUser ? 'text-white' : 'text-gray-800'
        }`}>
          {!isUser && showTranslation && translatedText 
            ? translatedText 
            : message.message}
        </Text>
      </View>

      {!isUser && (
        <View className="ml-1.5 self-center flex-row items-center">
          <TouchableOpacity 
            onPress={toggleTranslation}
            className="mr-1.5"
            disabled={isTranslating}
          >
            <View className={`rounded-full p-1.5 ${
              showTranslation ? 'bg-blue-100' : 'bg-gray-200'
            }`}>
              {isTranslating ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <MaterialIcons 
                  name={showTranslation ? "g-translate" : "translate"} 
                  size={16} 
                  color={showTranslation ? "#007AFF" : "#666"} 
                />
              )}
            </View>
          </TouchableOpacity>
          
          {onPlay && (
            <TouchableOpacity 
              onPress={handlePlayStop}
            >
              <View className={`rounded-full p-1.5 ${
                isPlaying ? 'bg-red-100' : 'bg-blue-100'
              }`}>
                <Ionicons 
                  name={isPlaying ? "stop-circle" : "play-circle"} 
                  size={16} 
                  color={isPlaying ? "#f43f5e" : "#007AFF"} 
                />
              </View>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
} 