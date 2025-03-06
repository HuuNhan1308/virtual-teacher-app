import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Message as MessageType } from '@/types';

interface MessageProps {
  message: MessageType;
  onPlay?: (message: MessageType) => void;
  isPlaying?: boolean;
}

export default function Message({ message, onPlay, isPlaying }: MessageProps) {
  const [showTranslation, setShowTranslation] = useState(false);

  const toggleTranslation = () => {
    setShowTranslation(!showTranslation);
  };

  return (
    <View className={`flex-row items-start my-1 px-4 max-w-[80%] ${message.isUser ? 'self-end' : 'self-start'}`}>
      <View 
        className={`flex-1 rounded-2xl p-3 shadow-md ${
          message.isUser 
            ? 'bg-blue-500 rounded-tr-none shadow-blue-400/50' 
            : 'bg-gray-100 rounded-tl-none shadow-gray-300/50'
        }`}
        style={{
          elevation: 3,
        }}
      >
        <Text className={`text-base leading-5 ${
          message.isUser ? 'text-white' : 'text-gray-800'
        }`}>
          {message.text}
        </Text>
        
        {!message.isUser && message.translation && (
          <View className="mt-2">
            <TouchableOpacity 
              onPress={toggleTranslation}
              className="self-start p-1"
            >
              <Ionicons 
                name={showTranslation ? "language" : "language-outline"} 
                size={20} 
                color={showTranslation ? "#007AFF" : "#666"}
              />
            </TouchableOpacity>
            {showTranslation && (
              <Text className="mt-1 text-sm text-gray-600 italic">
                {message.translation}
              </Text>
            )}
          </View>
        )}
      </View>

      {!message.isUser && onPlay && (
        <TouchableOpacity 
          onPress={() => onPlay(message)}
          className="ml-2 self-center"
        >
          <Ionicons 
            name={isPlaying ? "pause-circle" : "play-circle"} 
            size={24} 
            color="#007AFF"
          />
        </TouchableOpacity>
      )}
    </View>
  );
} 