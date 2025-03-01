import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'
import { router } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

const Home = () => {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-5 py-6">
        {/* Header */}
        <View className="items-center mb-8">
          <Text className="text-2xl font-JakartaBold text-gray-800">
            Welcome Home
          </Text>
        </View>

        {/* Chat Button */}
        <TouchableOpacity
          onPress={() => router.push('/(chat)')}
          className="bg-blue-500 rounded-full py-4 px-6 mt-4"
          activeOpacity={0.7}
        >
          <Text className="text-white text-center font-JakartaSemiBold text-lg">
            Start Chat
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default Home
