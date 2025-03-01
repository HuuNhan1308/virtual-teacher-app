import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SignUpRequestModel } from '@/types'
import { router } from 'expo-router'
import { signUp } from '@/services/authServices'
import { Ionicons } from '@expo/vector-icons'

// Get screen dimensions for responsive design
const { width, height } = Dimensions.get('window')

export default function SignUp() {
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    fullName: ''
  })

  // Error state
  const [errors, setErrors] = useState({
    email: '',
    username: '',
    password: '',
    fullName: ''
  })

  // Password visibility state
  const [showPassword, setShowPassword] = useState(false)

  // Validation function
  const validateForm = () => {
    let isValid = true
    const newErrors = {
      email: '',
      username: '',
      password: '',
      fullName: ''
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required'
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
      isValid = false
    }

    // Username validation
    if (!formData.username) {
      newErrors.username = 'Username is required'
      isValid = false
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
      isValid = false
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required'
      isValid = false
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
      isValid = false
    }

    // Full name validation
    if (!formData.fullName) {
      newErrors.fullName = 'Full name is required'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  // Handle form submission
  const handleSignUp = async () => {
    if (validateForm()) {
      // Proceed with sign up
      const signUpModel: SignUpRequestModel = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        fullname: formData.fullName
      }
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(signUpModel),
        });
        const data = await response.json();
        if (data.success) {
          Alert.alert('Success', 'Sign up successful')
          router.replace('/(auth)/sign-in')
        }
      }
      catch (error) {
        Alert.alert('Error', 'Sign up failed')
      }
      console.log('Form is valid', signUpModel)
    } else {
      Alert.alert('Error', 'Please fill in the form correctly')
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ minHeight: height }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-5 justify-center">
          <View className="mb-10">
            <Text className="text-3xl text-gray-800 text-center mb-2 font-JakartaBold">
              Create Account
            </Text>
            <Text className="text-base text-gray-600 text-center font-JakartaLight">
              Please fill in the form to continue
            </Text>
          </View>

          <View className="space-y-5">
            <View className="space-y-2">
              <Text className="text-base font-semibold text-gray-700 ml-1 font-JakartaSemiBold pb-1">
                Email
              </Text>
              <View className={`flex-row items-center bg-white border rounded-full px-3 
                ${errors.email ? 'border-red-400' : 'border-gray-300'}`}>
                <Ionicons name="mail-outline" size={20} color="#666" className="mr-2" />
                <TextInput
                  className="flex-1 py-3 text-base text-gray-700 font-Jakarta"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#666"
                />
              </View>
              {errors.email ? (
                <Text className="text-red-500 text-xs ml-1 font-JakartaMedium">
                  {errors.email}
                </Text>
              ) : null}
            </View>

            <View className="space-y-2 mt-4">
              <Text className="text-base font-semibold text-gray-700 ml-1 font-JakartaSemiBold pb-1">
                Username
              </Text>
              <View className={`flex-row items-center bg-white border rounded-full px-3 
                ${errors.username ? 'border-red-400' : 'border-gray-300'}`}>
                <Ionicons name="person-outline" size={20} color="#666" className="mr-2" />
                <TextInput
                  className="flex-1 py-3 text-base text-gray-700 font-Jakarta"
                  placeholder="Choose a username"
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
                  placeholder="Create a password"
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  secureTextEntry={!showPassword}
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

            <View className="space-y-2 mt-4">
              <Text className="text-base font-semibold text-gray-700 ml-1 font-JakartaSemiBold pb-1">
                Full Name
              </Text>
              <View className={`flex-row items-center bg-white border rounded-full px-3 
                ${errors.fullName ? 'border-red-400' : 'border-gray-300'}`}>
                <Ionicons name="person-circle-outline" size={20} color="#666" className="mr-2" />
                <TextInput
                  className="flex-1 py-3 text-base text-gray-700 font-Jakarta"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChangeText={(text) => setFormData({ ...formData, fullName: text })}
                  placeholderTextColor="#666"
                />
              </View>
              {errors.fullName ? (
                <Text className="text-red-500 text-xs ml-1 font-JakartaMedium">
                  {errors.fullName}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity 
              onPress={handleSignUp}
              className="bg-blue-500 rounded-full py-4 mt-6 shadow-lg shadow-blue-500"
            >
              <Text className="text-white text-center font-bold text-base font-JakartaBold">
                Sign Up
              </Text>
            </TouchableOpacity>

            <View className="mt-8 p-4 border-t border-gray-200">
              <View className="flex-row justify-center items-center space-x-1">
                <Text className="text-gray-600 text-sm font-Jakarta">
                  Already have an account?
                </Text>
                <TouchableOpacity onPress={() => router.replace('/(auth)/sign-in')}>
                  <Text className="text-blue-500 font-bold text-sm font-JakartaBold">
                    &nbsp;Sign in
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
