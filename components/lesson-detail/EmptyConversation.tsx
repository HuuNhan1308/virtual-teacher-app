import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface EmptyConversationProps {
  onCreateConversation: () => void;
  isLoading?: boolean;
}

const EmptyConversation = ({ 
  onCreateConversation, 
  isLoading = false 
}: EmptyConversationProps) => {
  return (
    <View className="p-6 border border-blue-100 bg-gradient-to-b from-blue-50 to-white rounded-xl">
      <View className="items-center">
        <View className="items-center justify-center w-20 h-20 mb-5 bg-white border border-blue-100 rounded-full shadow-sm">
          <Ionicons
            name="chatbubbles-outline"
            size={36}
            color="#3B82F6"
          />
        </View>
        <Text className="mb-2 text-lg font-semibold text-gray-800 font-JakartaSemiBold">
          Start Your Journey
        </Text>
        <Text className="text-sm text-center text-gray-600 mb-6 max-w-[280px] font-JakartaRegular">
          Begin your learning experience by starting your first
          conversation with your virtual teacher
        </Text>
        <TouchableOpacity
          onPress={onCreateConversation}
          disabled={isLoading}
          className={`flex-row items-center px-6 py-3.5 bg-blue-500 rounded-xl shadow-blue-500/30 ${isLoading ? 'opacity-70' : ''}`}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" style={{ marginRight: 4 }} />
          ) : (
            <Ionicons name="add-circle" size={20} color="white" />
          )}
          <Text className="ml-2 text-base font-medium text-white font-JakartaSemiBold">
            {isLoading ? 'Creating...' : 'Start First Conversation'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default EmptyConversation; 