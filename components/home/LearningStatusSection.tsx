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
  
  const getLevelMessage = () => {
    const level = account.profile?.level;
    if (!level || level === "1") return "Just getting started!";
    return "Making great progress!";
  };
  
  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
      }}
      className="p-6 mb-5 bg-white rounded-3xl"
    >
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center">
          <View className="p-2 bg-blue-100 rounded-full">
            <Ionicons name="stats-chart" size={22} color="#3B82F6" />
          </View>
          <Text className="ml-3 text-xl font-bold text-gray-800">
            Learning Status
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </View>

      <View className="p-5 mb-3 border-[1.5px] border-green-200 rounded-xl bg-green-50">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-base text-gray-700 font-JakartaSemiBold">
              Your Level
            </Text>
            <Text className="text-xs text-gray-500 font-JakartaRegular mt-1">
              {getLevelMessage()}
            </Text>
          </View>
          <View className="px-4 py-2 bg-green-200 rounded-full">
            <Text className="text-sm font-bold text-green-800">
              Level {account.profile?.level || "1"}
            </Text>
          </View>
        </View>

        <View className="w-full h-3 bg-gray-200 rounded-full mb-3 overflow-hidden">
          <View
            className="h-3 bg-gradient-to-r from-green-400 to-green-600 rounded-full"
            style={{ width: "25%" }}
          />
        </View>

        <View className="flex-row items-center">
          <Ionicons name="star" size={16} color="#10B981" />
          <Text className="ml-2 text-sm text-gray-700 font-JakartaMedium">
            Keep practicing to reach the next level!
          </Text>
        </View>
      </View>

      {/* <View className="flex-row gap-3 mt-4">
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
      </View> */}
    </Animated.View>
  );
};

export default LearningStatusSection; 