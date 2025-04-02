import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Account } from "@/types";
import { router } from "expo-router";

type InterestsSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

const InterestsSection = ({ account, fadeAnim, slideAnim }: InterestsSectionProps) => {
  const handleHobbyPress = (hobby: string) => {
    router.push({
      pathname: "/(chat)",
      params: {
        id: `hobby_${hobby.toLowerCase()}`
      }
    });
  };

  const handleGoalPress = (goal: string) => {
    router.push({
      pathname: "/(chat)",
      params: {
        id: `goal_${goal.toLowerCase()}`
      }
    });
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
      className="p-5 bg-white rounded-2xl"
    >
      <View className="flex-row items-center mb-4">
        <Ionicons name="heart-outline" size={24} color="#3B82F6" />
        <Text className="ml-2 text-xl font-bold text-gray-800">
          Based on Your Interests
        </Text>
      </View>

      <View className="mb-3">
        <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
          Your Hobbies
        </Text>
        <View className="flex-row flex-wrap">
          {account.profile?.hobbies?.split(", ").map((hobby, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleHobbyPress(hobby)}
              className="px-3 py-2 m-1 border border-green-100 rounded-lg bg-green-50"
            >
              <Text className="text-base font-medium text-green-700">
                {hobby}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View>
        <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
          Your Goals
        </Text>
        <View className="flex-row flex-wrap">
          {account.profile?.goals?.split(", ").map((goal, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleGoalPress(goal)}
              className="px-3 py-2 m-1 border border-blue-100 rounded-lg bg-blue-50"
            >
              <Text className="text-base font-medium text-blue-700">
                {goal}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Animated.View>
  );
};

export default InterestsSection; 