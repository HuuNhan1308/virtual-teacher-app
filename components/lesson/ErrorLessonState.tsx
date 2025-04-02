import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface ErrorLesssonStateProps {
  errorMessage: string;
  onRetry: () => void;
}

const ErrorLesssonState = ({ errorMessage, onRetry }: ErrorLesssonStateProps) => {
  return (
    <View className="items-center justify-center py-8">
      <View className="items-center justify-center w-16 h-16 mb-4 bg-red-100 rounded-full">
        <Ionicons name="warning-outline" size={28} color="#EF4444" />
      </View>
      <Text className="mb-2 text-lg font-semibold text-slate-800">
        Oops! Something went wrong
      </Text>
      <Text className="mb-6 text-sm text-center text-slate-500">
        {errorMessage}
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        className="flex-row items-center px-4 py-2 bg-indigo-100 rounded-lg"
      >
        <Ionicons name="refresh" size={18} color="#4F46E5" />
        <Text className="ml-2 text-sm font-medium text-indigo-700">
          Try Again
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ErrorLesssonState; 