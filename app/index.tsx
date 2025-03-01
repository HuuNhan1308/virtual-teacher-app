import { View, Text, TouchableOpacity, Animated, ImageBackground } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import useAuthStore from '@/store/AuthStore';
import useAPIKeyStore from '@/store/APIKeyStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOpenAiKey } from '@/services/staticServices';

export default function Index() {
  const { authenticate, isAuthenticated } = useAuthStore();
  const { setAPIKey } = useAPIKeyStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check stored token
        const storedToken = await AsyncStorage.getItem('token');
        if (storedToken) {
          await authenticate(storedToken);
        }

        // Get OpenAI key
        const response = await fetch('/api/setting/openai-key');
        const { key } = await response.json();

        if (key) {
          setAPIKey(key);
          console.log('OpenAI initialized successfully');
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Redirect href="/(root)/(tabs)/home" />
  }
  
  return <Redirect href="/(setup)/welcome" />
} 