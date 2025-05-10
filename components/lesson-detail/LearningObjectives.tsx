import React from 'react';
import { View, Text, Animated } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface LearningObjectivesProps {
  objectives: string;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

const LearningObjectives = ({ 
  objectives,
  fadeAnim,
  slideAnim
}: LearningObjectivesProps) => {
  return (
    <Animated.View className="mx-4 mb-3 p-5 bg-white rounded-2xl shadow-black/10 opacity-0 translate-y-[50px]"
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View className="flex-row items-center mb-4">
        <Ionicons name="flag-outline" size={24} color="#3B82F6" />
        <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
          Learning Objectives
        </Text>
      </View>
      <Text className="text-base leading-relaxed text-gray-700 font-JakartaRegular">
        {objectives}
      </Text>
    </Animated.View>
  );
};

export default LearningObjectives; 