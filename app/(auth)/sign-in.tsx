import React, { useContext, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { login } from '@/services/authServices'
import { LoginRequestModel } from '@/types'
import { Link, router } from 'expo-router'
import useAuthStore from '@/store/AuthStore'
import { ApiResponse } from '@/types'

export default function SignIn() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })

  const [errors, setErrors] = useState({
    username: '',
    password: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const { authenticate, token, isAuthenticated } = useAuthStore()

  const validateForm = () => {
    let isValid = true
    const newErrors = {
      username: '',
      password: ''
    }

    if (!formData.username) {
      newErrors.username = 'Username is required'
      isValid = false
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
      isValid = false
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
      isValid = false
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleLogin = async () => {
    if (validateForm()) {
      try {
        const loginModel: LoginRequestModel = {
          username: formData.username,
          password: formData.password
        }
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(loginModel),
        });
        const data = await response.json();
        if (data?.statusCode === 200) {
          Alert.alert('Success', 'Login successful')
          await authenticate(data?.data)
          router.replace('/')
        }
      } catch (error) {
        Alert.alert('Error', 'Invalid username or password')
      }
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-5 justify-center">
        <View className="mb-10">
          <Text className="text-3xl text-gray-800 text-center mb-2 font-JakartaBold">
            Welcome👋
          </Text>
          <Text className="text-base text-gray-600 text-center font-JakartaLight">
            Sign in to your account
          </Text>
        </View>

        <View className="space-y-5">
          <View className="space-y-2">
            <Text className="text-base font-semibold text-gray-700 ml-1 font-JakartaSemiBold pb-1">
              Username
            </Text>
            <View className={`flex-row items-center bg-white border rounded-full px-3 
              ${errors.username ? 'border-red-400' : 'border-gray-300'}`}>
              <Ionicons name="person-outline" size={20} color="#666" className="mr-2" />
              <TextInput
                className="flex-1 py-3 text-base text-gray-700 font-Jakarta"
                placeholder="Enter your username"
                value={formData.username}
                onChangeText={(text) => setFormData({ ...formData, username: text })}
                autoCapitalize="none"
                placeholderTextColor="#666"
              />
            </View>
            {errors.username ? (
              <Text className="text-red-500 text-xs ml-1 font-JakartaMedium">
                {errors.username}
              </Text>
            ) : null}
          </View>

          <View className="space-y-2 mt-4">
            <Text className="text-base font-semibold text-gray-700 ml-1 font-JakartaSemiBold pb-1">
              Password
            </Text>
            <View className={`flex-row items-center bg-white border rounded-full px-3 
              ${errors.password ? 'border-red-400' : 'border-gray-300'}`}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" className="mr-2" />
              <TextInput
                className="flex-1 py-3 text-base text-gray-700 font-Jakarta"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                placeholderTextColor="#666"
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                className="p-2"
              >
                <Ionicons 
                  name={showPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color="#666" 
                />
              </TouchableOpacity>
            </View>
            {errors.password ? (
              <Text className="text-red-500 text-xs ml-1 font-JakartaMedium">
                {errors.password}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity 
            onPress={handleLogin}
            className="bg-blue-500 rounded-full py-4 mt-6 shadow-lg shadow-blue-500"
          >
            <Text className="text-white text-center font-bold text-base font-JakartaBold">
              Login
            </Text>
          </TouchableOpacity>

          <View className="mt-8 p-4 border-t border-gray-200">
            <View className="flex-row justify-center items-center space-x-1">
              <Text className="text-gray-600 text-sm font-Jakarta">
                Don't have an account?
              </Text>
              <TouchableOpacity onPress={() => router.replace('/(auth)/sign-up')}>
                <Text className="text-blue-500 font-bold text-sm font-JakartaBold">
                  &nbsp;Sign up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}
