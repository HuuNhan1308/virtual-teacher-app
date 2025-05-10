import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  ScrollView,
  Image,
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
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="flex-1 px-6 pt-10 pb-8">
          {/* Header */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="items-center"
          >
            <View className="items-center justify-center w-32 h-32 mb-8 shadow-md bg-gradient-to-br from-blue-50 to-blue-200 rounded-2xl shadow-blue-300">
              <Image
                source={require("@/assets/icons/logo.png")}
                className="w-full h-full object-cover rounded-2xl"
              />
            </View>
            <Text className="mb-3 text-3xl font-bold text-center text-gray-800 font-JakartaBold">
              Virtual Teacher
            </Text>
            <Text className="text-base text-center text-gray-600 font-JakartaRegular max-w-[320px] mb-10">
              Practice your English with a friendly AI-powered virtual teacher
            </Text>
          </Animated.View>

          {/* Middle section with features - enhanced spacing */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="p-6 mb-10 shadow-sm bg-gray-50 rounded-2xl"
          >
            <View className="mb-6">
              <View className="flex-row items-center mb-2.5">
                <View className="items-center justify-center w-12 h-12 mr-3.5 bg-blue-100 rounded-full shadow-sm shadow-blue-200">
                  <Ionicons name="mic-outline" size={24} color="#3B82F6" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Conversation Practice
                </Text>
              </View>
              <Text className="text-gray-600 ml-[4rem] font-JakartaRegular leading-relaxed">
                Practice speaking in real conversations
              </Text>
            </View>

            <View className="mb-6">
              <View className="flex-row items-center mb-2.5">
                <View className="items-center justify-center w-12 h-12 mr-3.5 bg-green-100 rounded-full shadow-sm shadow-green-200">
                  <Ionicons name="book-outline" size={24} color="#10B981" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Structured Learning
                </Text>
              </View>
              <Text className="text-gray-600 ml-[4rem] font-JakartaRegular leading-relaxed">
                Follow a learning path tailored to your level
              </Text>
            </View>

            <View>
              <View className="flex-row items-center mb-2.5">
                <View className="items-center justify-center w-12 h-12 mr-3.5 bg-orange-100 rounded-full shadow-sm shadow-orange-200">
                  <Ionicons name="time-outline" size={24} color="#F59E0B" />
                </View>
                <Text className="text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Learn at Your Pace
                </Text>
              </View>
              <Text className="text-gray-600 ml-[4rem] font-JakartaRegular leading-relaxed">
                Practice anytime, anywhere, at your own speed
              </Text>
            </View>
          </Animated.View>

          {/* Buttons Container - enhanced buttons */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <TouchableOpacity
              onPress={() => router.push("/setup/basic-setup")}
              className="w-full px-8 py-4 mb-4 bg-blue-500 rounded-xl"
              style={{
                shadowColor: "#3B82F6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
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
                style={{
                  shadowColor: "#EF4444",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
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
                onPress={() => router.push("/auth/sign-in")}
                className="w-full px-8 py-4 bg-white border border-gray-200 rounded-xl"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.07,
                  shadowRadius: 6,
                  elevation: 3,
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
