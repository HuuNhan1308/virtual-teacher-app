import React from "react";
import { View, Text, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Account } from "@/types";

type LearningStatusSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  streak: number;
};

const LearningStatusSection = ({ account, fadeAnim, slideAnim, streak }: LearningStatusSectionProps) => {
  const getStreakMessage = () => {
    if (streak === 0) {
      return "Start your learning journey today!";
    } else if (streak === 1) {
      return "Great start! Keep going tomorrow!";
    } else if (streak >= 2 && streak <= 6) {
      return `Amazing! Keep your ${streak}-day streak going!`;
    } else if (streak >= 7) {
      return `Incredible! You're on a ${streak}-day streak! 🔥`;
    }
    return "";
  };

  const getStreakColor = () => {
    if (streak === 0) {
      return "text-orange-700";
    } else if (streak === 1) {
      return "text-purple-700";
    } else if (streak >= 2 && streak <= 6) {
      return "text-purple-800";
    } else {
      return "text-purple-900";
    }
  };

  const getStreakBgColor = () => {
    if (streak === 0) {
      return "bg-purple-50";
    } else if (streak === 1) {
      return "bg-purple-100";
    } else if (streak >= 2 && streak <= 6) {
      return "bg-purple-100";
    } else {
      return "bg-purple-200";
    }
  };

  const getStreakBorderColor = () => {
    if (streak === 0) {
      return "border-purple-100";
    } else if (streak === 1) {
      return "border-purple-200";
    } else if (streak >= 2 && streak <= 6) {
      return "border-purple-300";
    } else {
      return "border-purple-400";
    }
  };
  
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

        <View className={`flex-1 p-4 border rounded-xl ${getStreakBorderColor()} ${getStreakBgColor()}`}>
          <Text className="mb-2 text-base text-purple-700 font-JakartaSemiBold">
            Streak
          </Text>
          <View className="flex-row items-center justify-center">
            <Ionicons 
              name="flame" 
              size={streak >= 7 ? 24 : 20} 
              color={streak > 0 ? (streak >= 7 ? "#7C3AED" : "#8B5CF6") : "#9CA3AF"} 
            />
            <Text className={`ml-1 text-xl ${getStreakColor()} font-JakartaBold`}>
              {streak} {streak === 1 ? "day" : "days"}
            </Text>
          </View>
          <Text className="mt-2 text-xs text-center text-gray-600 font-JakartaRegular">
            {getStreakMessage()}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

export default LearningStatusSection; 