import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Image,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import useAuthStore from "@/store/AuthStore";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Welcome() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const { isAuthenticated, token, logout } = useAuthStore();

  useEffect(() => {
    // Start animation once component mounts
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <StatusBar style="dark" />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="flex-1 px-6 pt-8 pb-8">
          {/* Header */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="items-center"
          >
            <View className="items-center justify-center mb-6 bg-blue-100 rounded-full w-28 h-28">
              <Ionicons name="chatbubble-outline" size={60} color="#3B82F6" />
            </View>
            <Text className="mb-2 text-3xl font-bold text-center text-gray-800 font-JakartaBold">
              Virtual Teacher
            </Text>
            <Text className="text-base text-center text-gray-600 font-JakartaRegular max-w-[300px] mb-6">
              Practice your English with a friendly AI-powered virtual teacher
            </Text>

            {/* Welcome Image - reduced height */}
            <View
              className="overflow-hidden w-[100%] h-[160px] rounded-2xl mb-6"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <Image
                source={require("@/assets/images/welcome.png")}
                className="w-full h-full"
                style={{ resizeMode: "cover" }}
              />
            </View>
          </Animated.View>

          {/* Middle section with features */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="my-2"
          >
            <View className="mb-6">
              <View className="flex-row items-center mb-2">
                <View className="items-center justify-center w-8 h-8 mr-3 bg-blue-100 rounded-full">
                  <Ionicons name="mic-outline" size={20} color="#3B82F6" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Conversation Practice
                </Text>
              </View>
              <Text className="text-gray-600 ml-11 font-JakartaRegular">
                Practice speaking in real conversations
              </Text>
            </View>

            <View className="mb-6">
              <View className="flex-row items-center mb-2">
                <View className="items-center justify-center w-8 h-8 mr-3 bg-green-100 rounded-full">
                  <Ionicons name="book-outline" size={20} color="#10B981" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Structured Learning
                </Text>
              </View>
              <Text className="text-gray-600 ml-11 font-JakartaRegular">
                Follow a learning path tailored to your level
              </Text>
            </View>

            <View className="mb-6">
              <View className="flex-row items-center mb-2">
                <View className="items-center justify-center w-8 h-8 mr-3 bg-orange-100 rounded-full">
                  <Ionicons name="time-outline" size={20} color="#F59E0B" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Learn at Your Pace
                </Text>
              </View>
              <Text className="text-gray-600 ml-11 font-JakartaRegular">
                Practice anytime, anywhere, at your own speed
              </Text>
            </View>
          </Animated.View>

          {/* Buttons Container */}
          <Animated.View style={{ opacity: fadeAnim }} className="mt-6">
            <TouchableOpacity
              onPress={() => router.push("/(setup)/basic-setup")}
              className="w-full px-8 py-4 mb-4 bg-blue-500 rounded-xl"
              style={{
                shadowColor: "#3B82F6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 5,
              }}
              activeOpacity={0.7}
            >
              <Text className="text-base font-medium text-center text-white font-JakartaSemiBold">
                Get Started
              </Text>
            </TouchableOpacity>

            {isAuthenticated ? (
              <TouchableOpacity
                onPress={async () => {
                  await logout();
                }}
                className="w-full px-8 py-4 border border-red-100 rounded-xl bg-red-50"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center justify-center">
                  <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                  <Text className="ml-2 text-base font-medium text-center text-red-500 font-JakartaSemiBold">
                    Log Out
                  </Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => router.push("/(auth)/sign-in")}
                className="w-full px-8 py-4 bg-white border border-gray-200 rounded-xl"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  elevation: 2,
                }}
                activeOpacity={0.7}
              >
                <View className="flex-row items-center justify-center">
                  <Ionicons name="log-in-outline" size={20} color="#3B82F6" />
                  <Text className="ml-2 text-base font-medium text-center text-blue-500 font-JakartaSemiBold">
                    Sign In
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
