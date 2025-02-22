import React from 'react';
import { Ionicons } from "@expo/vector-icons";
import { Stack, Tabs, router } from "expo-router";
import { StatusBar, View } from "react-native";

const AuthLayout = () => {
  return (
    <>
      <Stack>
        <Stack.Screen name="sign-in" options={{ headerShown: true }} />
        <Stack.Screen name="sign-up" options={{ headerShown: true }} />
      </Stack>
    </>
  );
};

export default AuthLayout;
