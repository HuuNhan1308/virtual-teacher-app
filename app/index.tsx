import { View, Text, TouchableOpacity, Animated, ImageBackground } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import useAuthStore from '@/store/AuthStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Index() {
  const { authenticate, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkStoredToken = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        console.log("storedToken", storedToken)
        if (storedToken) {
          console.log("Attempting to authenticate with token");
          await authenticate(storedToken);
          console.log("Authentication successful");
        }
      } catch (error) {
        console.error('Error checking stored token:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkStoredToken();
  }, []);

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Redirect href="/(root)/(tabs)/home" />
  }
  
  return <Redirect href="/(setup)/welcome" />
} 