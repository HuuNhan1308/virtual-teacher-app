import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Account } from "@/types";

type GreetingSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

const GreetingSection = ({ account, fadeAnim, slideAnim }: GreetingSectionProps) => {
  // Current time greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <Animated.View
      className="mb-6"
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-lg text-gray-600 font-JakartaMedium">
            {getGreeting()}
          </Text>
          <Text className="mt-1 text-2xl text-gray-800 font-JakartaBold">
            {account.profile?.fullName}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          className="items-center justify-center rounded-full shadow-md w-14 h-14"
          style={{ backgroundColor: "rgba(219, 234, 254, 0.9)" }}
        >
          <View className="items-center justify-center w-12 h-12 bg-white rounded-full">
            <Ionicons name="person" size={24} color="#3B82F6" />
          </View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default GreetingSection; 