import React from 'react';
import { View, Text, Animated } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface KeyVocabularyProps {
  vocabulary: string;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

const KeyVocabulary = ({ 
  vocabulary,
  fadeAnim,
  slideAnim 
}: KeyVocabularyProps) => {
  return (
    <Animated.View className="mx-4 mt-1 mb-3 p-5 bg-white rounded-2xl shadow-black/10 opacity-0 translate-y-[50px]"
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View className="flex-row items-center mb-4">
        <Ionicons name="book-outline" size={24} color="#3B82F6" />
        <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
          Key Vocabulary
        </Text>
      </View>
      <View className="flex-row flex-wrap">
        {vocabulary
          .split(", ")
          .map((word: string, index: number) => (
            <View
              key={index}
              className="bg-blue-50 px-3.5 py-2 rounded-full mr-2 mb-2 border border-blue-100"
            >
              <Text className="text-sm text-blue-700 font-JakartaMedium">
                {word}
              </Text>
            </View>
          ))}
      </View>
    </Animated.View>
  );
};

export default KeyVocabulary; 