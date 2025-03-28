import { View, Text, ScrollView, TouchableOpacity, Dimensions } from "react-native"
import React from "react"
import { useLocalSearchParams, router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"

const LessonDetail = () => {
  const { data } = useLocalSearchParams()
  const lesson = JSON.parse(data as string)[0]
  const screenWidth = Dimensions.get('window').width

  const getProgressColor = (progress: number) => {
    if (progress === 0) return 'bg-slate-300'
    if (progress < 50) return 'bg-yellow-400'
    if (progress < 100) return 'bg-blue-400'
    return 'bg-green-500'
  }

  const getProgressTextColor = (progress: number) => {
    if (progress === 0) return 'text-slate-700'
    if (progress < 50) return 'text-yellow-700'
    if (progress < 100) return 'text-blue-700'
    return 'text-green-700'
  }

  const navigateToConversation = (conversationId: string) => {
    // router.push(`/(lesson)/${lesson.id}/conversation/${conversationId}`)
  }

  const handleCreateConversation = () => {
    // TODO: Implement conversation creation
    console.log("Create new conversation")
  }
  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header with Gradient Background */}
      <View className="bg-indigo-500">
        <View className="p-4">
          <View className="flex-row items-center mb-4">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="w-8 h-8 bg-white/30 rounded-full items-center justify-center mr-3"
            >
              <Ionicons name="arrow-back" size={20} color="white" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-white">Lesson Details</Text>
          </View>
          
          <Text className="text-3xl font-bold text-white mb-3">
            {lesson.title}
          </Text>
          
          <View className="flex-row items-center flex-wrap mb-4">
            <View className="bg-white/30 px-3 py-1 rounded-full mr-2 mb-2">
              <Text className="text-sm font-medium text-white">
                Level {lesson.level}
              </Text>
            </View>
            <View className="bg-white/30 px-3 py-1 rounded-full mr-2 mb-2">
              <Text className="text-sm font-medium text-white">
                {lesson.topic}
              </Text>
            </View>
            <View className="bg-white/30 px-3 py-1 rounded-full mb-2 flex-row items-center">
              <Ionicons name="time-outline" size={14} color="white" />
              <Text className="text-sm font-medium text-white ml-1">
                {lesson.durationEstimation} min
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View className="flex-row px-4 pb-4">
          <View className="flex-1 bg-white rounded-xl p-3 mr-2 shadow-sm">
            <View className="flex-row items-center mb-2">
              <View className="w-8 h-8 bg-indigo-100 rounded-full items-center justify-center mr-2">
                <Ionicons name="chatbubbles-outline" size={16} color="#4F46E5" />
              </View>
              <Text className="text-lg font-bold text-slate-900">
                {lesson.conversationScripts.length}
              </Text>
            </View>
            <Text className="text-xs text-slate-700">Total Conversations</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 ml-2 shadow-sm">
            <View className="flex-row items-center mb-2">
              <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center mr-2">
                <Ionicons name="trophy-outline" size={16} color="#22C55E" />
              </View>
              <Text className="text-lg font-bold text-slate-900">
                {lesson.conversationScripts.filter((s: { progress: number }) => s.progress === 100).length}
              </Text>
            </View>
            <Text className="text-xs text-slate-700">Completed</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Learning Objectives Section */}
        <View className="p-4 bg-white border-b border-slate-200">
          <View className="flex-row items-center mb-3">
            <View className="w-6 h-6 bg-indigo-100 rounded-full items-center justify-center mr-2">
              <Ionicons name="flag-outline" size={14} color="#4F46E5" />
            </View>
            <Text className="text-base font-semibold text-slate-900">
              Learning Objectives
            </Text>
          </View>
          <Text className="text-sm text-slate-700 leading-relaxed pl-8">
            {lesson.learningObjectives}
          </Text>
        </View>

        {/* Vocabulary Section */}
        <View className="p-4 bg-white border-b border-slate-200">
          <View className="flex-row items-center mb-3">
            <View className="w-6 h-6 bg-indigo-100 rounded-full items-center justify-center mr-2">
              <Ionicons name="book-outline" size={14} color="#4F46E5" />
            </View>
            <Text className="text-base font-semibold text-slate-900">
              Key Vocabulary
            </Text>
          </View>
          <View className="flex-row flex-wrap pl-8">
            {lesson.vocabulary.split(', ').map((word: string, index: number) => (
              <View key={index} className="bg-indigo-50 px-3 py-1.5 rounded-full mr-2 mb-2">
                <Text className="text-sm text-indigo-700">{word}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Conversations Section */}
        <View className="p-4">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center">
              <View className="w-6 h-6 bg-indigo-100 rounded-full items-center justify-center mr-2">
                <Ionicons name="chatbubbles-outline" size={14} color="#4F46E5" />
              </View>
              <Text className="text-base font-semibold text-slate-900">
                Your Conversations
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleCreateConversation}
              className="flex-row items-center bg-indigo-600 px-4 py-2 rounded-lg shadow-sm"
            >
              <Ionicons name="add" size={18} color="white" />
              <Text className="text-sm font-medium text-white ml-1">
                New Conversation
              </Text>
            </TouchableOpacity>
          </View>

          {lesson.conversationScripts.length > 0 ? (
            <View className="flex-row flex-wrap -m-1 justify-between">
              {lesson.conversationScripts.map((script: any, index: number) => (
                <View 
                  key={script.id}
                  style={{ width: (screenWidth - 40) / 2 }}
                  className="p-1"
                >
                  <TouchableOpacity
                    onPress={() => navigateToConversation(script.id)}
                    className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm active:bg-slate-50"
                  >
                    <View className="flex-row items-start justify-between mb-3">
                      <View>
                        <Text className="text-sm font-medium text-slate-900 mb-1">
                          Conversation {index + 1}
                        </Text>
                        <Text className="text-xs text-slate-600">
                          {new Date(script.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <View className={`w-2 h-2 rounded-full ${script.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`} />
                    </View>
                    <View>
                      <View className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-1">
                        <View 
                          className={`h-full rounded-full ${getProgressColor(script.progress)}`}
                          style={{ width: `${script.progress}%` }}
                        />
                      </View>
                      <Text className={`text-xs font-medium ${getProgressTextColor(script.progress)}`}>
                        {script.progress}% Complete
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <View className="items-center">
                <View className="w-16 h-16 bg-indigo-50 rounded-full items-center justify-center mb-4">
                  <Ionicons name="chatbubbles-outline" size={32} color="#4F46E5" />
                </View>
                <Text className="text-lg font-semibold text-slate-900 mb-2">
                  Start Your Journey
                </Text>
                <Text className="text-sm text-slate-600 text-center mb-6 max-w-[240px]">
                  Begin your learning experience by starting your first conversation
                </Text>
                <TouchableOpacity 
                  onPress={handleCreateConversation}
                  className="flex-row items-center bg-indigo-600 px-6 py-3 rounded-xl shadow-sm"
                >
                  <Ionicons name="add-circle" size={20} color="white" />
                  <Text className="text-sm font-medium text-white ml-2">
                    Start First Conversation
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default LessonDetail

