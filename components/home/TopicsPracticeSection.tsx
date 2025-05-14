import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert } from "react-native";

type TopicsPracticeSectionProps = {
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
};

const TopicsPracticeSection = ({ fadeAnim, slideAnim }: TopicsPracticeSectionProps) => {
  const topics = [
    { name: "Grammar", icon: "pencil", color: "#3B82F6", bgColor: "bg-blue-100" },
    { name: "Vocabulary", icon: "book", color: "#10B981", bgColor: "bg-green-100" },
    { name: "Pronunciation", icon: "mic", color: "#F59E0B", bgColor: "bg-orange-100" },
  ];

  const showAlert = (topic: string) => {
    Alert.alert("Coming Soon", "This feature is coming soon");
  };

  const navigateToTopic = (topic: string) => {
    router.push({
      pathname: "/(chat)",
      params: {
        id: `practice_${topic.toLowerCase()}`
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
      className="p-5 mb-5 bg-white rounded-2xl"
    >
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <Ionicons name="book-outline" size={24} color="#3B82F6" />
          <Text className="ml-2 text-xl font-bold text-gray-800">
            Topics to Practice
          </Text>
        </View>
        <TouchableOpacity>
          <Text className="text-blue-500 font-JakartaMedium">
            See All
          </Text>
        </TouchableOpacity>
      </View>

      <View className="space-y-3">
        {topics.map((topic, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => showAlert(topic.name)}
            className="flex-row items-center p-4 border border-gray-100 rounded-xl bg-gray-50"
          >
            <View
              className={`w-10 h-10 items-center justify-center rounded-full mr-3 ${topic.bgColor}`}
            >
              <Ionicons
                name={topic.icon as any}
                size={20}
                color={topic.color}
              />
            </View>
            <View className="flex-1">
              <Text className="text-base text-gray-800 font-JakartaSemiBold">
                {topic.name}
              </Text>
              <Text className="text-sm text-gray-500 font-JakartaRegular">
                Practice with your teacher
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#9CA3AF"
            />
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );
};

export default TopicsPracticeSection; 