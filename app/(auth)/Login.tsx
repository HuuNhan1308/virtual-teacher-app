import React, { useContext, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { login } from '../services/auth'
import { LoginRequestModel } from '../models/auth.model'
import { Link, router } from 'expo-router'
import { AuthContext } from '../store/AuthContext'
import { ResponseModel } from '../models/response.model'
export default function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })

  const [errors, setErrors] = useState({
    username: '',
    password: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const authContext = useContext(AuthContext)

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
        const response = await login(loginModel) as ResponseModel<string>
        if (response?.statusCode === 200) {
          Alert.alert('Success', 'Login successful')
          await authContext.authenticate(response?.data)
          router.push('/Home')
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
          <Text className="text-3xl font-bold text-gray-800 text-center mb-2">
            Welcome Back! 👋
          </Text>
          <Text className="text-base text-gray-600 text-center">
            Sign in to your account
          </Text>
        </View>

        <View className="space-y-5">
          <View className="space-y-2">
            <Text className="text-sm font-semibold text-gray-700 ml-1">
              Username
            </Text>
            <View className={`flex-row items-center bg-white border rounded-xl px-3 
              ${errors.username ? 'border-red-400' : 'border-gray-300'}`}>
              <Ionicons name="person-outline" size={20} color="#666" className="mr-2" />
              <TextInput
                className="flex-1 py-3 text-base text-gray-700"
                placeholder="Enter your username"
                value={formData.username}
                onChangeText={(text) => setFormData({ ...formData, username: text })}
                autoCapitalize="none"
                placeholderTextColor="#666"
              />
            </View>
            {errors.username ? (
              <Text className="text-red-500 text-xs ml-1">
                {errors.username}
              </Text>
            ) : null}
          </View>

          <View className="space-y-2">
            <Text className="text-sm font-semibold text-gray-700 ml-1">
              Password
            </Text>
            <View className={`flex-row items-center bg-white border rounded-xl px-3 
              ${errors.password ? 'border-red-400' : 'border-gray-300'}`}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" className="mr-2" />
              <TextInput
                className="flex-1 py-3 text-base text-gray-700"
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
              <Text className="text-red-500 text-xs ml-1">
                {errors.password}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity 
            onPress={handleLogin}
            className="bg-blue-500 py-2 rounded-xl mt-2 shadow-sm shadow-blue-500"
          >
            <Text className="text-white text-center font-bold text-base">
              Login
            </Text>
          </TouchableOpacity>

          <View className="flex-row justify-center items-center mt-5 space-x-1">
            <Text className="text-gray-600 text-sm">
              Don't have an account?
            </Text>
            <Link href="/SignUp" asChild>
              <TouchableOpacity>
                <Text className="text-blue-500 font-bold text-sm">
                  &nbsp;Sign up
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}
