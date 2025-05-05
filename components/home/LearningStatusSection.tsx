import React from "react";
import { View, Text, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Account } from "@/types";

type LearningStatusSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

const LearningStatusSection = ({ account, fadeAnim, slideAnim }: LearningStatusSectionProps) => {
  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
      }}
      className="p-5 mb-5 bg-white rounded-2xl"
    >
      <View className="flex-row items-center mb-4">
        <Ionicons name="stats-chart-outline" size={24} color="#3B82F6" />
        <Text className="ml-2 text-xl font-bold text-gray-800">
          Learning Status
        </Text>
      </View>

      <View className="p-4 border border-green-100 rounded-xl bg-green-50">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-base text-gray-700 font-JakartaSemiBold">
            Your Level
          </Text>
          <View className="px-3 py-1 bg-green-100 rounded-full">
            <Text className="text-sm font-medium text-green-700">
              {account.profile?.level}
            </Text>
          </View>
        </View>

        <View className="w-full h-2.5 bg-gray-200 rounded-full mb-3">
          <View
            className="h-2.5 bg-green-500 rounded-full"
            style={{ width: "25%" }}
          ></View>
        </View>

        <Text className="text-sm text-gray-600 font-JakartaRegular">
          Keep practicing to reach the next level!
        </Text>
      </View>

      <View className="flex-row gap-3 mt-4">
        <View className="flex-1 p-4 border border-blue-100 rounded-xl bg-blue-50">
          <Text className="mb-2 text-base text-blue-700 font-JakartaSemiBold">
            Weekly Goal
          </Text>
          <View className="flex-row items-center justify-center">
            <Text className="text-xl text-blue-800 font-JakartaBold">
              3
            </Text>
            <Text className="text-gray-600 font-JakartaRegular">
              /7 days
            </Text>
          </View>
        </View>

        <View className="flex-1 p-4 border border-purple-100 rounded-xl bg-purple-50">
          <Text className="mb-2 text-base text-purple-700 font-JakartaSemiBold">
            Streak
          </Text>
          <View className="flex-row items-center justify-center">
            <Ionicons name="flame" size={20} color="#8B5CF6" />
            <Text className="ml-1 text-xl text-purple-800 font-JakartaBold">
              3 days
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

export default LearningStatusSection; 