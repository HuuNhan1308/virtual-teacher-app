import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Account } from "@/types";
import { getStreak } from "@/services/userServices";

type GreetingSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

// Define styles using StyleSheet for shadow effects
const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
});

const GreetingSection = ({ account, fadeAnim, slideAnim }: GreetingSectionProps) => {
  const [streak, setStreak] = useState(0);
  
  // Current time greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Get streak color based on streak count
  const getStreakColor = () => {
    if (streak === 0) return "text-gray-600";
    if (streak === 1) return "text-purple-700";
    if (streak >= 2 && streak <= 6) return "text-purple-800";
    return "text-purple-900";
  };

  // Get streak bg color based on streak count
  const getStreakBgColor = () => {
    if (streak === 0) return "bg-purple-50";
    if (streak === 1) return "bg-purple-100";
    if (streak >= 2 && streak <= 6) return "bg-purple-100";
    return "bg-purple-200";
  };

  // Get streak border color
  const getStreakBorderColor = () => {
    if (streak === 0) return "border-purple-100";
    if (streak === 1) return "border-purple-200";
    if (streak >= 2 && streak <= 6) return "border-purple-300";
    return "border-purple-400";
  };

  useEffect(() => {
    getStreak().then((streak) => {
      setStreak(streak.data?.streak || 0);
    });
  }, []);

  // Get user's first name for more personal greeting
  const getFirstName = () => {
    const fullName = account.profile?.fullName || "";
    return fullName.split(" ")[0];
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        ...styles.cardShadow,
      }}
      className="p-5 mb-5 bg-white rounded-2xl"
    >
      <View className="flex-row items-center">
        <View className="h-14 w-14 bg-blue-100 rounded-full items-center justify-center mr-4" style={styles.avatarShadow}>
          <Text className="text-2xl text-blue-600 font-JakartaBold">
            {getFirstName().charAt(0)}
          </Text>
        </View>
        
        <View className="flex-1">
          <Text className="text-lg text-gray-600 font-JakartaMedium">
            {getGreeting()},
          </Text>
          <Text className="text-2xl text-gray-800 font-JakartaBold">
            {getFirstName()}
          </Text>
        </View>

        <View className={`flex-row items-center px-3 py-2 rounded-full ${getStreakBgColor()} border ${getStreakBorderColor()}`}>
          <Ionicons 
            name="flame" 
            size={streak >= 7 ? 20 : 18} 
            color={streak > 0 ? (streak >= 7 ? "#7C3AED" : "#8B5CF6") : "#9CA3AF"} 
          />
          <Text className={`ml-1 ${getStreakColor()} font-JakartaSemiBold`}>
            {streak} {streak === 1 ? "day" : "days"}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

export default GreetingSection; 