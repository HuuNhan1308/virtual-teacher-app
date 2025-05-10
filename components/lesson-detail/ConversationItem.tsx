import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { ConversationScript } from '@/types';

interface ConversationItemProps {
  script: ConversationScript;
  index: number;
  onNavigateToConversation: (conversationId: string, progress: number) => void;
}

const ConversationItem = ({ 
  script, 
  index, 
  onNavigateToConversation 
}: ConversationItemProps) => {
  const getProgressColor = (progress: number) => {
    if (progress === 0) return "bg-slate-300";
    if (progress < 50) return "bg-yellow-400";
    if (progress < 100) return "bg-blue-400";
    return "bg-green-500";
  };

  const getProgressTextColor = (progress: number) => {
    if (progress === 0) return "text-slate-700";
    if (progress < 50) return "text-yellow-700";
    if (progress < 100) return "text-blue-700";
    return "text-green-700";
  };

  return (
    <TouchableOpacity
      key={script.id}
      className="overflow-hidden bg-white border border-gray-200 rounded-xl active:bg-gray-50 mb-2 shadow-black/10"
      onPress={() => onNavigateToConversation(script.id, script.progress)}
    >
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <View className="items-center justify-center w-10 h-10 mr-3 bg-blue-100 rounded-full">
              <Text className="text-sm font-medium text-blue-700 font-JakartaSemiBold">
                {index + 1}
              </Text>
            </View>
            <View>
              <Text className="text-base font-semibold text-gray-800 font-JakartaSemiBold">
                Conversation {index + 1}
              </Text>
              <Text className="text-xs text-gray-500 font-JakartaRegular">
                {script.createdAt ? new Date(script.createdAt).toLocaleDateString() : ''}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <View
              className={`w-3 h-3 rounded-full mr-2 ${
                script.progress === 100
                  ? "bg-green-500"
                  : "bg-blue-500"
              }`}
            />
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#9CA3AF"
            />
          </View>
        </View>
        <View>
          <View className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-1.5">
            <View
              className={`h-full rounded-full ${getProgressColor(
                script.progress
              )}`}
              style={{ width: `${script.progress}%` }}
            />
          </View>
          <Text
            className={`text-sm font-medium ${getProgressTextColor(
              script.progress
            )} font-JakartaMedium`}
          >
            {script.progress}% Complete
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ConversationItem; 