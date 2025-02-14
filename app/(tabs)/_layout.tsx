import React from 'react';
import { Ionicons } from "@expo/vector-icons";
import { Tabs, router } from "expo-router";
import { View } from "react-native";

const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "#1D1D25",
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
        },
        tabBarInactiveTintColor: "gray",
        tabBarActiveTintColor: "#3BBDFE",
      }}
    >
      <Tabs.Screen
        name="Home"
        options={{
          headerShown: false,
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => (
            <View className="items-center">
              <Ionicons name="home" size={24} color={focused ? "#3BBDFE" : "gray"} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="User"
        options={{
          headerShown: false,
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => (
            <View className="items-center">
              <Ionicons name="person" size={24} color={focused ? "#3BBDFE" : "gray"} />
            </View>
          ),
        }}

      />

    </Tabs>
  );
};

export default TabsLayout;
