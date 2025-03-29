import { View, Text, TouchableOpacity, Animated, ImageBackground } from 'react-native';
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
      className="flex-1"
      style={{ opacity: fadeAnim }}
    >
      <StatusBar style="light" />
      
      <ImageBackground
        source={require('@/assets/images/welcome.png')}
        className="flex-1 w-full h-full"
        resizeMode="cover"
      >
        {/* Overlay để làm tối background một chút */}
        <View className="flex-1 bg-black/30">
          {/* Buttons Container - đặt ở cuối màn hình */}
          <View className="absolute w-full px-8 bottom-16">
            <TouchableOpacity
              onPress={() => router.push("/(setup)/basic-setup")}
              className="w-full py-4 rounded-full shadow-lg bg-white/90"
              activeOpacity={0.9}
            >
              <Text className="text-lg text-center text-blue-500 font-JakartaSemiBold">
                Get Started
              </Text>
            </TouchableOpacity>

            {!isAuthenticated ? (
              <TouchableOpacity
                onPress={() => router.push("/(auth)/sign-in")}
                className="mt-4"
                activeOpacity={0.7}
              >
                <Text className="text-xl text-center text-white underline font-JakartaSemiBold">
                  Login
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={async () => {
                  await logout();
                }}
                className="w-full py-4 mt-4 bg-red-500 rounded-full"
                activeOpacity={0.7}
              >
                <Text className="text-xl font-semibold text-center text-white font-JakartaSemiBold">
                  Log out
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ImageBackground>
    </Animated.View>
  );
} 