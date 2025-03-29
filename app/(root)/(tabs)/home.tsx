import { useEffect, useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Animated,
} from "react-native";
import React from "react";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { getMyProfile } from "@/services/userServices";
import { UserProfile } from "@/types";
import useAuthStore from "@/store/AuthStore";

const Home = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Current time greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getMyProfile();
        setProfile(response.data);

        // Start animation once data is loaded
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start();
      } catch (err) {
        console.error("Profile Fetch Error:", err);
        setError("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <View className="items-center justify-center flex-1 bg-gradient-to-b from-blue-50 to-white">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-xl text-gray-600 font-JakartaMedium">
          Loading your dashboard...
        </Text>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View className="items-center justify-center flex-1 bg-gradient-to-b from-blue-50 to-white">
        <Ionicons name="alert-circle-outline" size={60} color="#EF4444" />
        <Text className="mt-4 text-xl text-red-500 font-JakartaSemiBold">
          {error || "Profile not found"}
        </Text>
        <TouchableOpacity
          onPress={() => router.replace("/(setup)/welcome")}
          className="px-6 py-3 mt-6 bg-blue-500 rounded-full"
        >
          <Text className="text-white font-JakartaSemiBold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <View className="flex-1 px-5 py-4">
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
                {profile.profile.fullName}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => router.push("/profile")}
              className="items-center justify-center rounded-full shadow-md w-14 h-14"
              style={{ backgroundColor: "rgba(219, 234, 254, 0.9)" }}
            >
              <View className="items-center justify-center w-12 h-12 bg-white rounded-full">
                <Ionicons name="person" size={24} color="#3B82F6" />
              </View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Virtual Teacher Section */}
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
              <Ionicons name="school-outline" size={24} color="#3B82F6" />
              <Text className="ml-2 text-xl font-bold text-gray-800">
                Your Virtual Teacher
              </Text>
            </View>

            {/* Virtual Teacher Card with gender-based styling */}
            <View
              className={`p-4 border rounded-xl ${
                profile.profile.virtualTeacher.isMale
                  ? "border-blue-200 bg-blue-50"
                  : "border-pink-200 bg-pink-50"
              }`}
            >
              <View className="flex-row items-center mb-3">
                <View
                  className={`items-center justify-center w-14 h-14 mr-3 rounded-full border-2 ${
                    profile.profile.virtualTeacher.isMale
                      ? "bg-blue-100 border-blue-300"
                      : "bg-pink-100 border-pink-300"
                  }`}
                >
                  <Ionicons
                    name={
                      profile.profile.virtualTeacher.isMale ? "male" : "female"
                    }
                    size={28}
                    color={
                      profile.profile.virtualTeacher.isMale
                        ? "#3B82F6"
                        : "#EC4899"
                    }
                  />
                </View>
                <View>
                  <Text className="text-lg font-bold text-gray-800">
                    {profile.profile.virtualTeacher.name}
                  </Text>
                  <View
                    className={`px-2 py-1 rounded-full w-fit ${
                      profile.profile.virtualTeacher.isMale
                        ? "bg-blue-100"
                        : "bg-pink-100"
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        profile.profile.virtualTeacher.isMale
                          ? "text-blue-600"
                          : "text-pink-600"
                      }`}
                    >
                      {profile.profile.virtualTeacher.code}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => router.push("/(chat)")}
                className={`flex-row items-center justify-center py-3 mt-2 rounded-xl ${
                  profile.profile.virtualTeacher.isMale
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

          {/* Learning Status Section */}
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
                    {profile.profile.level}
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

          {/* Quick Lessons Section */}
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
              {["Grammar", "Vocabulary", "Pronunciation"].map(
                (topic, index) => (
                  <TouchableOpacity
                    key={index}
                    className="flex-row items-center p-4 border border-gray-100 rounded-xl bg-gray-50"
                    onPress={() => router.push("/(chat)")}
                  >
                    <View
                      className={`w-10 h-10 items-center justify-center rounded-full mr-3 ${
                        index === 0
                          ? "bg-blue-100"
                          : index === 1
                          ? "bg-green-100"
                          : "bg-orange-100"
                      }`}
                    >
                      <Ionicons
                        name={
                          index === 0 ? "pencil" : index === 1 ? "book" : "mic"
                        }
                        size={20}
                        color={
                          index === 0
                            ? "#3B82F6"
                            : index === 1
                            ? "#10B981"
                            : "#F59E0B"
                        }
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base text-gray-800 font-JakartaSemiBold">
                        {topic}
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
                )
              )}
            </View>
          </Animated.View>

          {/* Custom Topics Based on Interests */}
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
                {profile.profile.hobbies.split(", ").map((hobby, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => router.push("/(chat)")}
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
                {profile.profile.goals.split(", ").map((goal, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => router.push("/(chat)")}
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
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default Home;
