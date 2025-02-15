import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import useAuthStore from '@/store/AuthStore';

export default function Welcome() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { isAuthenticated, token, logout } = useAuthStore();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);


  return (
    <Animated.View 
      className="flex-1 items-center justify-center bg-white"
      style={{ opacity: fadeAnim }}
    >
      <StatusBar style="dark" />
      
      {/* Welcome Section */}
      <View className="items-center space-y-4 px-4">
        <Text className="text-4xl font-bold text-gray-800">
          Welcome! 👋
        </Text>
        <Text className="text-center text-gray-600 text-lg">
          Start your conversation with our AI assistant
        </Text>
      </View>

      {/* Navigation Button */}
      <TouchableOpacity
        onPress={() => router.push("/(chat)")}
        className="mt-10 bg-blue-500 px-8 py-4 rounded-full"
        activeOpacity={0.7}
      >
        <Text className="text-white font-semibold text-lg">
          Start Chatting
        </Text>
      </TouchableOpacity>

      {/* Login/Logout Button */}
      {!isAuthenticated ? (
        <TouchableOpacity
          onPress={() => router.push("/(auth)/sign-in")}
          className="mt-4 bg-gray-500 px-8 py-4 rounded-full"
          activeOpacity={0.7}
        >
          <Text className="text-white font-semibold text-lg">
            Đăng nhập
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={async () => {
            await logout();
          }}
          className="mt-4 bg-red-500 px-8 py-4 rounded-full"
          activeOpacity={0.7}
        >
          <Text className="text-white font-semibold text-lg">
            Đăng xuất
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
} 