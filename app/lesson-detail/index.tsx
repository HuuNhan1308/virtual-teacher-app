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
  import React, { useRef, useEffect, useState, useCallback } from "react";
  import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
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
  import { createConversation } from "@/services/conversationServices";
  import { getLessonById } from "@/services/lessonPlanService";
  import { LessonPlan } from "@/types/DB/LessonPlan.model";
  
  const LessonDetail = () => {
  
    const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
    const insets = useSafeAreaInsets();
    const [isCreatingConversation, setIsCreatingConversation] = useState(false);
    const [lesson, setLesson] = useState<LessonPlan>({} as LessonPlan);
    const [isLoading, setIsLoading] = useState(true);
  
    // Calculate bottom padding to avoid content being hidden under the tab bar
    const tabBarHeight = Platform.OS === "ios" ? 50 + (insets.bottom || 12) : 60;
  
    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
  
    // Start animation once component mounts
    useEffect(() => {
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
  
    const fetchLesson = async () => {
      setIsLoading(true);
      try {
        const result = await getLessonById(lessonId);
        if (result.data) {
          setLesson(result.data);
        }
      } catch (error) {
        console.error("Error fetching lesson:", error);
      } finally {
        setIsLoading(false);
      }
    };
  
    // Fetch lesson data when screen comes into focus
    useFocusEffect(
      useCallback(() => {
        fetchLesson();
      }, [lessonId])
    );
  
    const navigateToConversation = (conversationId: string, progress: number) => {
      router.push({
        pathname: "/chat",
        params: {
          conversationId: conversationId,
          progress: progress.toString(),
          lesssonTitle: lesson.title,
          lessonId: lessonId
        }
      });
    };
  
    const handleCreateConversation = async () => {
      console.log("Create new conversation with id", lesson.id);
  
      setIsCreatingConversation(true);
  
      try {
        const { data } = await createConversation(lesson.id);
        navigateToConversation(data.conversationId, 0);
      } catch (error) {
        console.error("Error creating conversation:", error);
      } finally {
        setIsCreatingConversation(false);
      }
    };
  
    const completedConversations = lesson.conversationScripts?.filter(
      (s: { progress: number }) => s.progress === 100
    )?.length || 0;
  
    if (isLoading) {
      return (
        <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
          <View className="bg-gradient-to-r from-indigo-500 to-blue-600">
            <View className="p-4">
              <View className="flex-row items-center mb-4">
                <TouchableOpacity
                  onPress={() => router.navigate("/root/(tabs)/lesson")}
                  className="items-center justify-center w-10 h-10 mr-3 bg-white rounded-full"
                >
                  <Ionicons name="arrow-back" size={22} color="black" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-black font-JakartaSemiBold">
                  Lesson Details
                </Text>
              </View>
  
              {/* Loading skeleton for title */}
              <View className="h-8 bg-white/30 rounded-lg w-3/4 mb-3" />
  
              {/* Loading skeleton for tags */}
              <View className="flex-row flex-wrap items-center">
                <View className="h-8 bg-white/30 rounded-full w-24 mb-2 mr-2" />
                <View className="h-8 bg-white/30 rounded-full w-28 mb-2 mr-2" />
                <View className="h-8 bg-white/30 rounded-full w-20 mb-2" />
              </View>
            </View>
          </View>
  
          {/* Loading skeleton for stats */}
          <View className="mx-4 mt-4 p-5 bg-white rounded-2xl shadow-black/10">
            <View className="flex-row justify-between">
              <View className="h-20 bg-gray-100 rounded-xl w-[48%]" />
              <View className="h-20 bg-gray-100 rounded-xl w-[48%]" />
            </View>
          </View>
  
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text className="mt-4 text-gray-600 font-JakartaMedium text-center">
              Loading lesson content...
            </Text>
          </View>
        </SafeAreaView>
      );
    }
  
    return (
      <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
        {/* Header with Gradient Background */}
        <View className="bg-gradient-to-r from-indigo-500 to-blue-600">
          <View className="p-4">
            <View className="flex-row items-center mb-4">
              <TouchableOpacity
                onPress={() => router.navigate("/root/(tabs)/lesson")}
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
          totalConversations={lesson.conversationScripts?.length || 0}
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
            objectives={Array.isArray(lesson.learningObjectives) ? lesson.learningObjectives.join('\n• ') : lesson.learningObjectives || ''}
            fadeAnim={fadeAnim}
            slideAnim={slideAnim}
          />
  
          {/* Vocabulary Section */}
          <KeyVocabulary
            vocabulary={Array.isArray(lesson.vocabulary) ? lesson.vocabulary.join(', ') : lesson.vocabulary || ''}
            fadeAnim={fadeAnim}
            slideAnim={slideAnim}
          />
  
          {/* Conversations Section */}
          <ConversationList
            conversations={lesson.conversationScripts || []}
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
  