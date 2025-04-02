import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

const EmptyLessonState = () => {
  return (
    <View className="items-center justify-center flex-1 py-8">
      <View className="items-center justify-center w-16 h-16 mb-4 rounded-full bg-slate-100">
        <Ionicons name="book-outline" size={32} color="#94A3B8" />
      </View>
      <Text className="mb-2 text-lg font-semibold text-slate-800">
        No Lessons Available
      </Text>
      <Text className="text-sm text-slate-500 text-center max-w-[240px]">
        There are no lessons available for this level yet
      </Text>
    </View>
  );
};

export default EmptyLessonState; 