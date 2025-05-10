import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SplashScreen, Stack } from "expo-router";
import "../global.css"
import { useFonts } from "expo-font";
import * as React from 'react';

export default function RootLayout() {

  const [loaded] = useFonts({
    "Jakarta-Bold": require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "Jakarta-ExtraBold": require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
    "Jakarta-ExtraLight": require("../assets/fonts/PlusJakartaSans-ExtraLight.ttf"),
    "Jakarta-Light": require("../assets/fonts/PlusJakartaSans-Light.ttf"),
    "Jakarta-Medium": require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "Jakarta": require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "Jakarta-SemiBold": require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }
    return (
      <>
        <StatusBar hidden={true} />
        <Stack screenOptions={{
          headerShown: false,
        }}>
          <Stack.Screen 
            name="index"
          />
          <Stack.Screen 
            name="auth"
          />
          <Stack.Screen 
            name="chat"
          />
          <Stack.Screen 
            name="setup"
          />
          <Stack.Screen 
            name="root"
          />
        </Stack>
      </>
    );
  }