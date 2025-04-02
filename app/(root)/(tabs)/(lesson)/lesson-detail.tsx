import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  StatsCards,
  LearningObjectives,
  KeyVocabulary,
  ConversationList,
} from "@/components/lesson-detail";
import { createConversation } from "@/services/conversationService";

const LessonDetail = () => {
  const { data } = useLocalSearchParams();
  const lesson = JSON.parse(data as string)[0];
  const insets = useSafeAreaInsets();
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);

  // Calculate bottom padding to avoid content being hidden under the tab bar
  const tabBarHeight = Platform.OS === "ios" ? 50 + (insets.bottom || 12) : 60;

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    console.log(lesson)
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

  const navigateToConversation = (conversationId: string) => {
    // router.push(`/(lesson)/${lesson.id}/conversation/${conversationId}`)
  };

  const handleCreateConversation = async () => {
    // TODO: Implement conversation creation
    console.log("Create new conversation with id", lesson.id);
    
    setIsCreatingConversation(true);
    
    try {
      const conversationId = await createConversation(lesson.id);
      
      router.navigate({
        pathname: "/(chat)",
        params: {
          id: conversationId
        }
      });
    } catch (error) {
      console.error("Error creating conversation:", error);
    } finally {
      setIsCreatingConversation(false);
    }
  };

  const completedConversations = lesson.conversationScripts.filter(
    (s: { progress: number }) => s.progress === 100
  ).length;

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
      </View>

      {/* Stats Cards */}
      <StatsCards 
        totalConversations={lesson.conversationScripts.length}
        completedConversations={completedConversations}
        fadeAnim={fadeAnim}
        slideAnim={slideAnim}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 20 }}
      >
        {/* Learning Objectives Section */}
        <LearningObjectives 
          objectives={lesson.learningObjectives}
          fadeAnim={fadeAnim}
          slideAnim={slideAnim}
        />

        {/* Vocabulary Section */}
        <KeyVocabulary 
          vocabulary={lesson.vocabulary}
          fadeAnim={fadeAnim}
          slideAnim={slideAnim}
        />

        {/* Conversations Section */}
        <ConversationList 
          conversations={lesson.conversationScripts}
          lessonId={lesson.id}
          onCreateConversation={handleCreateConversation}
          onNavigateToConversation={navigateToConversation}
          fadeAnim={fadeAnim}
          slideAnim={slideAnim}
          isLoading={isCreatingConversation}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default LessonDetail;
