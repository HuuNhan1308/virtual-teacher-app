import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SignUpRequestModel } from '@/types'
import { router } from 'expo-router'
import { signUp } from '@/services/authServices'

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
        const response = await signUp(signUpModel)
        if (response) {
          Alert.alert('Success', 'Sign up successful')
          router.push('/(auth)/sign-in')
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
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ minHeight: height }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 p-5 justify-center">
          <Text className="text-3xl font-bold text-gray-800 mb-2 text-center">Create Account</Text>
          <Text className="text-base text-gray-600 mb-8 text-center">Please fill in the form to continue</Text>
          
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-800 mb-2">Email</Text>
            <TextInput
              className={`bg-white border ${errors.email ? 'border-red-400' : 'border-gray-200'} p-4 rounded-xl text-base text-gray-800 shadow-sm`}
              placeholder='Enter your email'
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#666"
            />
            {errors.email ? <Text className="text-red-400 text-xs mt-1 ml-1">{errors.email}</Text> : null}
          </View>

          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-800 mb-2">Username</Text>
            <TextInput
              className={`bg-white border ${errors.username ? 'border-red-400' : 'border-gray-200'} p-4 rounded-xl text-base text-gray-800 shadow-sm`}
              placeholder='Choose a username'
              value={formData.username}
              onChangeText={(text) => setFormData({ ...formData, username: text })}
              autoCapitalize="none"
              placeholderTextColor="#666"
            />
            {errors.username ? <Text className="text-red-400 text-xs mt-1 ml-1">{errors.username}</Text> : null}
          </View>

          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-800 mb-2">Password</Text>
            <TextInput
              className={`bg-white border ${errors.password ? 'border-red-400' : 'border-gray-200'} p-4 rounded-xl text-base text-gray-800 shadow-sm`}
              placeholder='Create a password'
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              secureTextEntry
              placeholderTextColor="#666"
            />
            {errors.password ? <Text className="text-red-400 text-xs mt-1 ml-1">{errors.password}</Text> : null}
          </View>

          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-800 mb-2">Full Name</Text>
            <TextInput
              className={`bg-white border ${errors.fullName ? 'border-red-400' : 'border-gray-200'} p-4 rounded-xl text-base text-gray-800 shadow-sm`}
              placeholder='Enter your full name'
              value={formData.fullName}
              onChangeText={(text) => setFormData({ ...formData, fullName: text })}
              placeholderTextColor="#666"
            />
            {errors.fullName ? <Text className="text-red-400 text-xs mt-1 ml-1">{errors.fullName}</Text> : null}
          </View>

          <TouchableOpacity 
            className="bg-blue-500 p-[18px] rounded-xl mt-5 shadow-md"
            onPress={handleSignUp}
          > 
            <Text className="text-white text-center font-bold text-base">Sign Up</Text>
          </TouchableOpacity>

          <View className="flex-row justify-center items-center mt-5 gap-1">
            <Text className="text-gray-600 text-sm">Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
              <Text className="text-blue-500 text-sm font-bold">Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
