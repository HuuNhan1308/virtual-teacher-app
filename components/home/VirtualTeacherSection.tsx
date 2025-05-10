import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Account } from "@/types";

type VirtualTeacherSectionProps = {
  account: Account;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

const VirtualTeacherSection = ({ account, fadeAnim, slideAnim }: VirtualTeacherSectionProps) => {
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
      {/* <View className="flex-row items-center mb-4">
        <Ionicons name="school-outline" size={24} color="#3B82F6" />
        <Text className="ml-2 text-xl font-bold text-gray-800">
          Your Virtual Teacher
        </Text>
      </View>

      {/* Virtual Teacher Card with gender-based styling */}
      <View
        className={`p-4 border rounded-xl ${
          account.profile?.virtualTeacher?.isMale
            ? "border-blue-200 bg-blue-50"
            : "border-pink-200 bg-pink-50"
        }`}
      >
        <View className="flex-row items-center mb-3">
          <View
            className={`items-center justify-center w-14 h-14 mr-3 rounded-full border-2 ${
              account.profile?.virtualTeacher?.isMale
                ? "bg-blue-100 border-blue-300"
                : "bg-pink-100 border-pink-300"
            }`}
          >
            <Ionicons
              name={
                account.profile?.virtualTeacher?.isMale ? "male" : "female"
              }
              size={28}
              color={
                account.profile?.virtualTeacher?.isMale
                  ? "#3B82F6"
                  : "#EC4899"
              }
            />
          </View>
          <View>
            <Text className="text-lg font-bold text-gray-800">
              {account.profile?.virtualTeacher?.name}
            </Text>
            <View
              className={`px-2 py-1 rounded-full w-fit ${
                account.profile?.virtualTeacher?.isMale
                  ? "bg-blue-100"
                  : "bg-pink-100"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  account.profile?.virtualTeacher?.isMale
                    ? "text-blue-600"
                    : "text-pink-600"
                }`}
              >
                {account.profile?.virtualTeacher?.code}
              </Text>
            </View>
          </View>
        </View> */}

        <TouchableOpacity
          onPress={() => router.push({
            pathname: "/(chat)",
            params: {
              id: "general chat"
            }
          })}
          className={`flex-row items-center justify-center py-3 mt-2 rounded-xl ${
            account.profile?.virtualTeacher?.isMale
              ? "bg-blue-500"
              : "bg-pink-500"
          }`}
          activeOpacity={0.7}
        >
          <Ionicons name="chatbubble-outline" size={20} color="white" />
          <Text className="ml-2 text-base text-white font-JakartaSemiBold">
            Start Conversation
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default VirtualTeacherSection; 