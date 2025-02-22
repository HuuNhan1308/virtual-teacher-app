import { View, Text, TouchableOpacity, Animated, ImageBackground } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import useAuthStore from '@/store/AuthStore';

export default function Welcome() {
  const { isAuthenticated } = useAuthStore();

  console.log("isAuthenticated", isAuthenticated)

  if(isAuthenticated) {
    return <Redirect href="/(root)/(tabs)/home" />
  }
  
  return <Redirect href="/(setup)/welcome" />
} 