import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import useAuthStore from '@/store/AuthStore'
import { router } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'

const Profile = () => {
  const { logout } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    router.replace('/(setup)/welcome')
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-5 py-6">
        {/* Header */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="person" size={40} color="#3B82F6" />
          </View>
          <Text className="text-2xl font-JakartaBold text-gray-800">
            Your Profile
          </Text>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-500 rounded-full py-4 px-6 mt-auto"
          activeOpacity={0.7}
        >
          <Text className="text-white text-center font-JakartaSemiBold text-lg">
            Đăng xuất
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default Profile