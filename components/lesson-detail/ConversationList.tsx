import React from 'react';
import { View, Text, TouchableOpacity, Animated, ActivityIndicator } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import ConversationItem from './ConversationItem';
import EmptyConversation from './EmptyConversation';
import { ConversationScript } from '@/types/DB/ConversationScript.model';

interface ConversationListProps {
  conversations: ConversationScript[];
  onCreateConversation: () => void;
  onNavigateToConversation: (conversationId: string, progress: number) => void;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  isLoading?: boolean;
}

const ConversationList = ({
  conversations,
  onCreateConversation,
  onNavigateToConversation,
  fadeAnim,
  slideAnim,
  isLoading = false
}: ConversationListProps) => {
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
    <Animated.View className="mx-4 mt-1 p-5 bg-white rounded-2xl shadow-black/10 opacity-0 translate-y-[50px]"
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center">
          <Ionicons name="chatbubbles-outline" size={24} color="#3B82F6" />
          <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
            Your Conversations
          </Text>
        </View>
        <TouchableOpacity
          onPress={onCreateConversation}
          disabled={isLoading}
          className={`flex-row items-center bg-blue-500 px-3.5 py-2 rounded-xl shadow-sm shadow-blue-500/20 ${isLoading ? 'opacity-70' : ''}`}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" style={{ marginRight: 4 }} />
          ) : (
            <Ionicons name="add" size={18} color="white" />
          )}
          <Text className="ml-1 text-sm font-medium text-white font-JakartaSemiBold">
            {isLoading ? 'Creating...' : 'New'}
          </Text>
        </TouchableOpacity>
      </View>

      {conversations.length > 0 ? (
        <View className="flex-col">
          {conversations.map((script, index) => (
            <ConversationItem 
              key={script.id}
              script={script}
              index={index}
              onNavigateToConversation={onNavigateToConversation}
            />
          ))}
        </View>
      ) : (
        <EmptyConversation 
          onCreateConversation={onCreateConversation}
          isLoading={isLoading}
        />
      )}
    </Animated.View>
  );
};

export default ConversationList; 