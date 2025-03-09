import { StyleSheet, Text, View, TouchableOpacity, Image, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import useAuthStore from '@/store/AuthStore'
import { router } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { getMyAccount } from '@/services/userServices'
import { Account } from '@/types'

const Profile = () => {
  const { logout } = useAuthStore()
  const [userInfo, setUserInfo] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUserInfo()
  }, [])

  const fetchUserInfo = async () => {
    try {
      setLoading(true)
      const response = await getMyAccount()
      if (response.statusCode === 200 && response.data) {
        setUserInfo(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch user information:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.replace('/(setup)/welcome')
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-5 py-6">
        {/* User Information */}
        <View className="p-4 mb-6">
          {loading ? (
            <ActivityIndicator size="large" color="#3B82F6" />
          ) : userInfo ? (
            <>
              <View className="items-center">
                <View className="bg-gray-200 border border-gray-300 rounded-xl p-4 w-full mt-2 mb-4 relative">
                  {/* Edit Button in top-right corner */}
                  <TouchableOpacity
                    className="absolute top-2 right-2 bg-white w-8 h-8 rounded-full items-center justify-center shadow-sm"
                    onPress={() => console.log('Edit profile')}
                  >
                    <Ionicons name="pencil" size={16} color="#3B82F6" />
                  </TouchableOpacity>
                  
                  <View className="items-start pl-1">
                    <View className="w-20 h-20 bg-white rounded-full items-center justify-center mb-3 self-start shadow-sm">
                      {userInfo.profile?.isMale ? (
                        <Ionicons name="male" size={30} color="#3B82F6" />
                      ) : (
                        <Ionicons name="female" size={30} color="#F472B6" />
                      )}
                    </View>
                    
                    <Text className="text-xl font-JakartaBold text-gray-800 mb-1 ml-2">
                      {userInfo.profile?.fullName || userInfo.username}
                    </Text>
                    
                    <Text className="text-blue-700 font-JakartaLight text-base ml-2">
                      Level: {userInfo.profile?.level || 'Not set'}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="items-center mt-4">
                <View className="w-full mb-2 px-1">
                  <Text className="text-xl font-JakartaBold text-gray-800">
                    Personal Plan
                  </Text>
                </View>
                <View className="bg-gray-200 border border-gray-300 rounded-xl px-4 py-2 w-full mb-4 relative">
                  <View className="space-y-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-lg font-Jakarta text-gray-800">
                        Goals:
                      </Text>
                      <View className="flex-row items-center flex-1 ml-3">
                        <Text className="text-gray-700 font-JakartaMedium p-2 flex-1 text-right">
                          {userInfo.profile?.goals || 'No goals set yet'}
                        </Text>
                        <TouchableOpacity 
                          onPress={() => console.log('Navigate to edit goals')}
                          className="p-2"
                          activeOpacity={0.7}
                        >
                          <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <View className="flex-row items-center justify-between">
                      <Text className="text-lg font-Jakarta text-gray-800">
                        Interests:
                      </Text>
                      <View className="flex-row items-center flex-1 ml-3">
                        <Text className="text-gray-700 font-JakartaMedium p-2 flex-1 text-right">
                          {userInfo.profile?.hobbies || 'No interests set yet'}
                        </Text>
                        <TouchableOpacity 
                          onPress={() => console.log('Navigate to edit interests')}
                          className="p-2"
                          activeOpacity={0.7}
                        >
                          <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Virtual Teacher Container */}
              <View className="items-center mt-2 mb-4">
                <View className="bg-gray-200 border border-gray-300 rounded-xl px-4 py-2 w-full relative">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-lg font-Jakarta text-gray-800">
                      Teacher:
                    </Text>
                    <View className="flex-row items-center flex-1 ml-3">
                      <Text className="text-gray-700 font-JakartaMedium p-2 flex-1 text-right">
                        {userInfo.profile?.virtualTeacher?.name || 'No teacher assigned'}
                      </Text>
                      <TouchableOpacity 
                        onPress={() => console.log('Navigate to select teacher')}
                        className="p-2"
                        activeOpacity={0.7}
                      >
                        <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>

              {/* Other Container */}
              <View className="items-center mt-2 mb-4">
                <View className="w-full mb-2 px-1">
                  <Text className="text-xl font-JakartaBold text-gray-800">
                    Other
                  </Text>
                </View>
                <View className="bg-gray-200 border border-gray-300 rounded-xl px-4 py-2 w-full relative">
                  <View className="space-y-2">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-lg font-Jakarta text-gray-800">
                        Terms & Conditions
                      </Text>
                      <TouchableOpacity 
                        onPress={() => console.log('Navigate to terms')}
                        className="p-2"
                        activeOpacity={0.7}
                      >
                        <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
                      </TouchableOpacity>
                    </View>
                    
                    <View className="flex-row items-center justify-between">
                      <Text className="text-lg font-Jakarta text-gray-800">
                        Privacy Policy
                      </Text>
                      <TouchableOpacity 
                        onPress={() => console.log('Navigate to privacy policy')}
                        className="p-2"
                        activeOpacity={0.7}
                      >
                        <Ionicons name="chevron-forward" size={20} color="#3B82F6" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <Text className="text-center text-gray-500">No user information available</Text>
          )}

          {/* Refresh and Logout links */}
          <View className="flex-row justify-around mt-4 mb-4">
            <TouchableOpacity
              onPress={fetchUserInfo}
              activeOpacity={0.7}
            >
              <Text className="text-gray-600 font-JakartaMedium text-base">
                Refresh Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <Text className="text-gray-600 font-JakartaMedium text-base">
                Sign out
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        
      </View>
    </SafeAreaView>
  )
}

export default Profile