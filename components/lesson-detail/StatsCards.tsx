import React from 'react';
import { View, Text, Animated } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface StatsCardsProps {
  totalConversations: number;
  completedConversations: number;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

const StatsCards = ({ 
  totalConversations, 
  completedConversations,
  fadeAnim,
  slideAnim
}: StatsCardsProps) => {
  return (
    <View className="flex-row px-4 pb-5">
      <Animated.View className="flex-1 mr-2 p-3 bg-white shadow-sm rounded-xl shadow-black/10 opacity-0 translate-y-[50px]"
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        <View className="flex-row items-center mb-2">
          <View className="items-center justify-center w-10 h-10 mr-2 bg-indigo-100 rounded-full">
            <Ionicons
              name="chatbubbles-outline"
              size={18}
              color="#4F46E5"
            />
          </View>
          <Text className="text-lg font-bold text-slate-900 font-JakartaSemiBold">
            {totalConversations}
          </Text>
        </View>
        <Text className="text-xs text-slate-700 font-JakartaMedium">
          Total Conversations
        </Text>
      </Animated.View>

      <Animated.View className="flex-1 ml-2 p-3 bg-white shadow-sm rounded-xl shadow-black/10 opacity-0 translate-y-[50px]"
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        <View className="flex-row items-center mb-2">
          <View className="items-center justify-center w-10 h-10 mr-2 bg-green-100 rounded-full">
            <Ionicons name="trophy-outline" size={18} color="#22C55E" />
          </View>
          <Text className="text-lg font-bold text-slate-900 font-JakartaSemiBold">
            {completedConversations}
          </Text>
        </View>
        <Text className="text-xs text-slate-700 font-JakartaMedium">
          Completed
        </Text>
      </Animated.View>
    </View>
  );
};

export default StatsCards; 