import React from "react";
import { Tabs } from "expo-router";
import { StyleSheet, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // Calculate proper tab bar height with safe area insets
  const tabBarHeight = Platform.OS === "ios" ? 50 + (insets.bottom || 12) : 60;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#3B82F6",
        tabBarInactiveTintColor: "#94A3B8",
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "rgba(0, 0, 0, 0.05)",
          elevation: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          height: tabBarHeight,
          paddingBottom: insets.bottom || 6,
          paddingTop: 6,
          paddingHorizontal: 10,
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        },
        tabBarLabelPosition: "below-icon",
        tabBarIconStyle: {
          width: 24,
          height: 24,
        },
        tabBarLabelStyle: {
          fontFamily: Platform.OS === "ios" ? "System" : "sans-serif-medium",
          fontSize: 11,
          marginTop: 6,
        },
        tabBarItemStyle: {
          paddingTop: 10,
          paddingBottom: Platform.OS === "ios" ? 0 : 4,
        },
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.customIconContainer}>
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={22}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="(lesson)"
        options={{
          title: "Lessons",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.customIconContainer}>
              <Ionicons
                name={focused ? "book" : "book-outline"}
                size={22}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.customIconContainer}>
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={22}
                color={color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  customIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 24,
    marginBottom: 2,
  },
});
