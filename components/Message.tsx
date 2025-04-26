import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Message as MessageType } from '@/types';

interface MessageProps {
  message: MessageType;
  onPlay?: (message: MessageType, format?: string) => void;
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
  const isUser = message.role === 'LEARNER';

  useEffect(() => {
    // Update translated text when message changes
    setTranslatedText(message.translation);
  }, [message]);

  const toggleTranslation = () => {
    // If there's no translation, simulate one (this would be replaced with actual API call in production)
    if (!translatedText && !isUser) {
      setTranslatedText("Bản dịch tiếng Việt sẽ xuất hiện ở đây...");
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
          >
            <View className={`rounded-full p-1.5 ${
              showTranslation ? 'bg-blue-100' : 'bg-gray-200'
            }`}>
              <MaterialIcons 
                name={showTranslation ? "g-translate" : "translate"} 
                size={16} 
                color={showTranslation ? "#007AFF" : "#666"} 
              />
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