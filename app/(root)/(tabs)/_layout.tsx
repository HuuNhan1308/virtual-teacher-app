import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#000',
        tabBarStyle: {
          backgroundColor: '#fff',
        },
        headerStyle: {
          backgroundColor: '#fff',
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="home" size={24} color={color} />
          ),
          headerShown: false
        }}
      />
      <Tabs.Screen
        name="(lesson)"
        options={{
          title: 'Lesson',
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="book" size={24} color={color} />
          ),
          headerShown: false
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="user" size={24} color={color} />
          ),
          headerShown: false
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({});