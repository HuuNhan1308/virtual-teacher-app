import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
} from "react-native";
import React, { useRef, useEffect } from "react";
import { useLocalSearchParams, router } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

const LessonDetail = () => {
  const { data } = useLocalSearchParams();
  const lesson = JSON.parse(data as string)[0];
  const screenWidth = Dimensions.get("window").width;
  const insets = useSafeAreaInsets();

  // Calculate bottom padding to avoid content being hidden under the tab bar
  const tabBarHeight = Platform.OS === "ios" ? 50 + (insets.bottom || 12) : 60;

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Start animation once component mounts
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getProgressColor = (progress: number) => {
    if (progress === 0) return "bg-slate-300";
    if (progress < 50) return "bg-yellow-400";
    if (progress < 100) return "bg-blue-400";
    return "bg-green-500";
  };

  const getProgressTextColor = (progress: number) => {
    if (progress === 0) return "text-slate-700";
    if (progress < 50) return "text-yellow-700";
    if (progress < 100) return "text-blue-700";
    return "text-green-700";
  };

  const navigateToConversation = (conversationId: string) => {
    // router.push(`/(lesson)/${lesson.id}/conversation/${conversationId}`)
  };

  const handleCreateConversation = () => {
    // TODO: Implement conversation creation
    console.log("Create new conversation");
  };

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      {/* Header with Gradient Background */}
      <View className="bg-gradient-to-r from-indigo-500 to-blue-600">
        <View className="p-4">
          <View className="flex-row items-center mb-4">
            <TouchableOpacity
              onPress={() => router.back()}
              className="items-center justify-center w-10 h-10 mr-3 bg-white rounded-full"
            >
              <Ionicons name="arrow-back" size={22} color="black" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-black font-JakartaSemiBold">
              Lesson Details
            </Text>
          </View>

          <Text className="mb-3 text-3xl font-bold text-black font-JakartaBold">
            {lesson.title}
          </Text>

          <View className="flex-row flex-wrap items-center">
            <View className="px-3 py-1.5 mb-2 mr-2 rounded-full bg-white">
              <Text className="text-sm font-medium text-black font-JakartaMedium">
                Level {lesson.level}
              </Text>
            </View>
            <View className="px-3 py-1.5 mb-2 mr-2 rounded-full bg-white">
              <Text className="text-sm font-medium text-black font-JakartaMedium">
                {lesson.topic}
              </Text>
            </View>
            <View className="flex-row items-center px-3 py-1.5 mb-2 rounded-full bg-white">
              <Ionicons name="time-outline" size={14} color="black" />
              <Text className="ml-1 text-sm font-medium text-black font-JakartaMedium">
                {lesson.durationEstimation} min
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View className="flex-row px-4 pb-5">
          <Animated.View
            style={{
              flex: 1,
              marginRight: 8,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            className="p-3 bg-white shadow-sm rounded-xl"
          >
            <View className="flex-row items-center mb-2">
              <View className="items-center justify-center w-10 h-10 mr-2 bg-indigo-100 rounded-full">
                <Ionicons
                  name="chatbubbles-outline"
                  size={18}
                  color="#4F46E5"
                />
              </View>
              <Text className="text-lg font-bold text-slate-900 font-JakartaSemiBold">
                {lesson.conversationScripts.length}
              </Text>
            </View>
            <Text className="text-xs text-slate-700 font-JakartaMedium">
              Total Conversations
            </Text>
          </Animated.View>

          <Animated.View
            style={{
              flex: 1,
              marginLeft: 8,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            className="p-3 bg-white shadow-sm rounded-xl"
          >
            <View className="flex-row items-center mb-2">
              <View className="items-center justify-center w-10 h-10 mr-2 bg-green-100 rounded-full">
                <Ionicons name="trophy-outline" size={18} color="#22C55E" />
              </View>
              <Text className="text-lg font-bold text-slate-900 font-JakartaSemiBold">
                {
                  lesson.conversationScripts.filter(
                    (s: { progress: number }) => s.progress === 100
                  ).length
                }
              </Text>
            </View>
            <Text className="text-xs text-slate-700 font-JakartaMedium">
              Completed
            </Text>
          </Animated.View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 20 }}
      >
        {/* Learning Objectives Section */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 3,
            margin: 16,
            marginBottom: 12,
          }}
          className="p-5 bg-white rounded-2xl"
        >
          <View className="flex-row items-center mb-4">
            <Ionicons name="flag-outline" size={24} color="#3B82F6" />
            <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
              Learning Objectives
            </Text>
          </View>
          <Text className="text-base leading-relaxed text-gray-700 font-JakartaRegular">
            {lesson.learningObjectives}
          </Text>
        </Animated.View>

        {/* Vocabulary Section */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 3,
            margin: 16,
            marginTop: 4,
            marginBottom: 12,
          }}
          className="p-5 bg-white rounded-2xl"
        >
          <View className="flex-row items-center mb-4">
            <Ionicons name="book-outline" size={24} color="#3B82F6" />
            <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
              Key Vocabulary
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {lesson.vocabulary
              .split(", ")
              .map((word: string, index: number) => (
                <View
                  key={index}
                  className="bg-blue-50 px-3.5 py-2 rounded-full mr-2 mb-2 border border-blue-100"
                >
                  <Text className="text-sm text-blue-700 font-JakartaMedium">
                    {word}
                  </Text>
                </View>
              ))}
          </View>
        </Animated.View>

        {/* Conversations Section */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 3,
            margin: 16,
            marginTop: 4,
          }}
          className="p-5 bg-white rounded-2xl"
        >
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-row items-center">
              <Ionicons name="chatbubbles-outline" size={24} color="#3B82F6" />
              <Text className="ml-2 text-xl font-bold text-gray-800 font-JakartaBold">
                Your Conversations
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleCreateConversation}
              className="flex-row items-center bg-blue-500 px-3.5 py-2 rounded-xl shadow-sm"
              style={{
                shadowColor: "#3B82F6",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 3,
                elevation: 2,
              }}
            >
              <Ionicons name="add" size={18} color="white" />
              <Text className="ml-1 text-sm font-medium text-white font-JakartaSemiBold">
                New
              </Text>
            </TouchableOpacity>
          </View>

          {lesson.conversationScripts.length > 0 ? (
            <View className="flex-col">
              {lesson.conversationScripts.map((script: any, index: number) => (
                <TouchableOpacity
                  key={script.id}
                  style={{
                    marginBottom: 10,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 2,
                  }}
                  onPress={() => navigateToConversation(script.id)}
                  className="overflow-hidden bg-white border border-gray-200 rounded-xl active:bg-gray-50"
                >
                  <View className="p-4">
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center">
                        <View className="items-center justify-center w-10 h-10 mr-3 bg-blue-100 rounded-full">
                          <Text className="text-sm font-medium text-blue-700 font-JakartaSemiBold">
                            {index + 1}
                          </Text>
                        </View>
                        <View>
                          <Text className="text-base font-semibold text-gray-800 font-JakartaSemiBold">
                            Conversation {index + 1}
                          </Text>
                          <Text className="text-xs text-gray-500 font-JakartaRegular">
                            {new Date(script.createdAt).toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row items-center">
                        <View
                          className={`w-3 h-3 rounded-full mr-2 ${
                            script.progress === 100
                              ? "bg-green-500"
                              : "bg-blue-500"
                          }`}
                        />
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#9CA3AF"
                        />
                      </View>
                    </View>
                    <View>
                      <View className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                        <View
                          className={`h-full rounded-full ${getProgressColor(
                            script.progress
                          )}`}
                          style={{ width: `${script.progress}%` }}
                        />
                      </View>
                      <Text
                        className={`text-sm font-medium ${getProgressTextColor(
                          script.progress
                        )} font-JakartaMedium`}
                      >
                        {script.progress}% Complete
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="p-6 border border-blue-100 bg-gradient-to-b from-blue-50 to-white rounded-xl">
              <View className="items-center">
                <View className="items-center justify-center w-20 h-20 mb-5 bg-white border border-blue-100 rounded-full shadow-sm">
                  <Ionicons
                    name="chatbubbles-outline"
                    size={36}
                    color="#3B82F6"
                  />
                </View>
                <Text className="mb-2 text-lg font-semibold text-gray-800 font-JakartaSemiBold">
                  Start Your Journey
                </Text>
                <Text className="text-sm text-center text-gray-600 mb-6 max-w-[280px] font-JakartaRegular">
                  Begin your learning experience by starting your first
                  conversation with your virtual teacher
                </Text>
                <TouchableOpacity
                  onPress={handleCreateConversation}
                  className="flex-row items-center px-6 py-3.5 bg-blue-500 rounded-xl"
                  style={{
                    shadowColor: "#3B82F6",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 6,
                    elevation: 5,
                  }}
                >
                  <Ionicons name="add-circle" size={20} color="white" />
                  <Text className="ml-2 text-base font-medium text-white font-JakartaSemiBold">
                    Start First Conversation
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LessonDetail;
