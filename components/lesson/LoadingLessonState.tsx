import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

const LoadingLessonState = () => {
  return (
    <View className="items-center justify-center flex-1 py-8">
      <ActivityIndicator size="large" color="#4F46E5" />
      <Text className="mt-4 text-sm text-slate-500">
        Loading lessons...
      </Text>
    </View>
  );
};

export default LoadingLessonState; 