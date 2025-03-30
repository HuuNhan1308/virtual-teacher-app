import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Platform,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { getMyRoadmap, getRoadmapByLevel } from "@/services/lessonPlanService";
import { LessonPlan } from "@/types/DB/LessonPlan.model";
import { ApiResponse } from "@/types/ApiResponse.model";
import {
  ScrollView,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { getMyAccount } from "@/services/userServices";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LEVELS = [
  { id: "A1", name: "Beginner" },
  { id: "A2", name: "Elementary" },
  { id: "B1", name: "Intermediate" },
  { id: "B2", name: "Upper Intermediate" },
  { id: "C1", name: "Advanced" },
  { id: "C2", name: "Mastery" },
];

const Lesson = () => {
  const [roadmap, setRoadmap] = useState<LessonPlan[]>([]);
  const [expandedLessons, setExpandedLessons] = useState<{
    [key: string]: boolean;
  }>({});
  const [selectedLevel, setSelectedLevel] = useState("");
  const [userMaxLevel, setUserMaxLevel] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [error, setError] = useState("");
  const screenWidth = Dimensions.get("window").width;
  const insets = useSafeAreaInsets();

  // Calculate bottom padding to avoid content being hidden under the tab bar
  const tabBarHeight = Platform.OS === "ios" ? 30 + (insets.bottom || 12) : 50;

  useEffect(() => {
    getUserProfile();
  }, []);

  useEffect(() => {
    if (selectedLevel && selectedLevel !== "") {
      fetchRoadmap(selectedLevel);
    }
  }, [selectedLevel]);

  const getUserProfile = async () => {
    try {
      setIsProfileLoading(true);
      const response = await getMyAccount();
      const data = response?.data;
      if (data) {
        setUserMaxLevel(data?.profile?.level || "A1");
        setSelectedLevel(data?.profile?.level || "A1");
      } else {
        // Default to A1 if profile data is not available
        setUserMaxLevel("A1");
        setSelectedLevel("A1");
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      // Set defaults in case of error
      setUserMaxLevel("A1");
      setSelectedLevel("A1");
    } finally {
      setIsProfileLoading(false);
    }
  };

  const fetchRoadmap = async (level: string) => {
    if (!level) return;

    try {
      setIsLoading(true);
      setError("");
      const res = (await getRoadmapByLevel(level)) as ApiResponse<LessonPlan[]>;
      if (res.statusCode === 200) {
        const sortedLessons = [...res.data].sort((a, b) =>
          a.title.localeCompare(b.title)
        );
        setRoadmap(sortedLessons);
      } else {
        throw new Error("Failed to get roadmap by level");
      }
    } catch (error) {
      console.error("Error fetching roadmap:", error);
      setError("Failed to load lessons. Please try again.");
      setRoadmap([]);
    } finally {
      setIsLoading(false);
    }
  };

  const isLevelLocked = (levelId: string) => {
    if (!userMaxLevel) return true; // If max level isn't loaded yet, lock everything

    const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
    const userMaxIndex = levels.indexOf(userMaxLevel);
    const levelIndex = levels.indexOf(levelId);

    // Only lock levels that are higher than the user's maximum level
    return userMaxIndex === -1 || levelIndex > userMaxIndex;
  };

  // Check if a lesson is the last one in the level and should be locked
  const isLastLessonAndLocked = (
    lesson: LessonPlan,
    allLessons: LessonPlan[]
  ) => {
    // Skip check if not on current user level
    if (selectedLevel !== userMaxLevel) return false;

    // Sort lessons by title to ensure consistent ordering
    const sortedLessons = [...allLessons].sort((a, b) =>
      a.title.localeCompare(b.title)
    );

    // Check if this is the last lesson in the level
    const isLastLesson =
      sortedLessons[sortedLessons.length - 1].id === lesson.id;

    if (!isLastLesson) return false;

    // If it's the last lesson, check if all other lessons have progress >= 70%
    const otherLessons = sortedLessons.filter((l) => l.id !== lesson.id);

    // If there are no other lessons, don't lock it
    if (otherLessons.length === 0) return false;

    // Check if all other lessons have progress >= 70%
    const allOthersCompleted = otherLessons.every((l) => {
      const maxProgress = getMaxProgress(l.conversationScripts);
      return maxProgress >= 70;
    });

    // Lock if not all other lessons are completed
    return !allOthersCompleted;
  };

  const toggleLesson = (lessonId: string) => {
    setExpandedLessons((prev) => ({
      ...prev,
      [lessonId]: !prev[lessonId],
    }));
  };

  const navigateToLesson = (lessonId: string) => {
    const dataLesson = roadmap.filter((lesson) => lesson.id === lessonId);

    // Add isLastInLevel and prerequisitesCompleted properties
    const lessonData = dataLesson.map((lesson) => ({
      ...lesson,
      isLastInLevel: isLastLessonAndLocked(lesson, roadmap),
      prerequisitesCompleted: !isLastLessonAndLocked(lesson, roadmap),
    }));

    router.push({
      pathname: "/(lesson)/lesson-detail",
      params: {
        data: JSON.stringify(lessonData),
      },
    });
  };

  const navigateToConversation = (lessonId: string, conversationId: string) => {
    // router.push(`/(lesson)/${lessonId}/conversation/${conversationId}`)
  };

  const getMaxProgress = (scripts: any[]) => {
    if (scripts.length === 0) return 0;
    return Math.max(...scripts.map((script) => script.progress));
  };

  const getProgressColor = (progress: number) => {
    if (progress === 0) return "bg-slate-300";
    if (progress < 50) return "bg-yellow-400";
    if (progress < 100) return "bg-blue-400";
    return "bg-green-500";
  };

  const getProgressTextColor = (progress: number) => {
    if (progress === 0) return "text-slate-600";
    if (progress < 50) return "text-yellow-600";
    if (progress < 100) return "text-blue-600";
    return "text-green-600";
  };

  const getConversationPairs = (conversations: any[]) => {
    const pairs = [];
    for (let i = 0; i < conversations.length; i += 2) {
      pairs.push(conversations.slice(i, i + 2));
    }
    return pairs;
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-slate-50">
        <View className="p-4 bg-white border-b border-slate-200">
          <Text className="text-2xl font-bold text-slate-800">
            My Learning Path
          </Text>
          <Text className="mt-1 text-sm text-slate-500">
            Track your progress through lessons
          </Text>
        </View>

        {/* Level Tabs */}
        <View className="bg-white border-b border-slate-200">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            className="py-3"
          >
            {isProfileLoading ? (
              // Show loading placeholder for level tabs
              <View className="flex-row items-center justify-center w-full h-[52px]">
                <ActivityIndicator size="small" color="#4F46E5" />
                <Text className="ml-2 text-sm text-slate-500">
                  Loading levels...
                </Text>
              </View>
            ) : (
              LEVELS.map((level) => {
                const isLocked = isLevelLocked(level.id);
                const isSelected = selectedLevel === level.id;
                const isCurrentLevel = userMaxLevel === level.id;
                return (
                  <TouchableOpacity
                    key={level.id}
                    onPress={() => !isLocked && setSelectedLevel(level.id)}
                    className={`h-[52px] w-[100px] rounded-xl mr-3 items-center justify-center ${
                      isSelected
                        ? "bg-indigo-600"
                        : isCurrentLevel
                        ? "bg-indigo-100"
                        : isLocked
                        ? "bg-slate-50"
                        : "bg-white border border-slate-200"
                    } ${isLocked ? "opacity-70" : ""}`}
                    disabled={isLocked}
                  >
                    <Text
                      className={`text-sm font-semibold leading-none mb-1.5 ${
                        isSelected
                          ? "text-white"
                          : isCurrentLevel
                          ? "text-indigo-600"
                          : isLocked
                          ? "text-slate-400"
                          : "text-slate-700"
                      }`}
                    >
                      {level.id}
                    </Text>
                    <Text
                      className={`text-[11px] leading-none text-center px-1 ${
                        isSelected
                          ? "text-white/90"
                          : isCurrentLevel
                          ? "text-indigo-500"
                          : isLocked
                          ? "text-slate-400"
                          : "text-slate-500"
                      }`}
                      numberOfLines={1}
                    >
                      {level.name}
                    </Text>
                    {isLocked && (
                      <View className="absolute top-2 right-2">
                        <Ionicons
                          name="lock-closed"
                          size={10}
                          color="#94A3B8"
                        />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-2"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: tabBarHeight + 20 }} // Added padding to ensure content is visible
        >
          {isLoading || isProfileLoading ? (
            <View className="items-center justify-center flex-1 py-8">
              <ActivityIndicator size="large" color="#4F46E5" />
              <Text className="mt-4 text-sm text-slate-500">
                Loading lessons...
              </Text>
            </View>
          ) : error ? (
            <View className="items-center justify-center py-8">
              <View className="items-center justify-center w-16 h-16 mb-4 bg-red-100 rounded-full">
                <Ionicons name="warning-outline" size={28} color="#EF4444" />
              </View>
              <Text className="mb-2 text-lg font-semibold text-slate-800">
                Oops! Something went wrong
              </Text>
              <Text className="mb-6 text-sm text-center text-slate-500">
                {error}
              </Text>
              <TouchableOpacity
                onPress={() => fetchRoadmap(selectedLevel)}
                className="flex-row items-center px-4 py-2 bg-indigo-100 rounded-lg"
              >
                <Ionicons name="refresh" size={18} color="#4F46E5" />
                <Text className="ml-2 text-sm font-medium text-indigo-700">
                  Try Again
                </Text>
              </TouchableOpacity>
            </View>
          ) : roadmap.length > 0 ? (
            roadmap.map((lesson) => {
              const maxProgress = getMaxProgress(lesson.conversationScripts);
              const conversationPairs = getConversationPairs(
                lesson.conversationScripts
              );
              const isLocked = isLastLessonAndLocked(lesson, roadmap);

              return (
                <View
                  key={lesson.id}
                  style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 3,
                    marginBottom: 16,
                    opacity: isLocked ? 0.7 : 1,
                  }}
                  className={`bg-white border rounded-xl border-slate-100 ${
                    isLocked ? "border-slate-300" : ""
                  }`}
                >
                  <View className="p-4">
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1 mr-3">
                        <View className="flex-row items-center">
                          <Text
                            className={`mb-1 text-lg font-semibold ${
                              isLocked ? "text-slate-500" : "text-slate-800"
                            }`}
                          >
                            {lesson.title}
                          </Text>
                          {isLocked && (
                            <View className="ml-2">
                              <Ionicons
                                name="lock-closed"
                                size={16}
                                color="#94A3B8"
                              />
                            </View>
                          )}
                        </View>
                        <View className="flex-row flex-wrap items-center">
                          <View
                            className={`${
                              isLocked ? "bg-slate-400" : "bg-indigo-600"
                            } px-2 py-0.5 rounded mr-2 mb-2`}
                          >
                            <Text className="text-xs font-medium text-white">
                              {lesson.level}
                            </Text>
                          </View>
                          {isLocked && (
                            <View className="bg-slate-200 px-2 py-0.5 rounded mr-2 mb-2">
                              <Text className="text-xs font-medium text-slate-600">
                                Test Lesson
                              </Text>
                            </View>
                          )}
                          <Text
                            className={`mb-2 mr-2 text-sm ${
                              isLocked ? "text-slate-500" : "text-slate-600"
                            }`}
                          >
                            {lesson.topic}
                          </Text>
                          <View className="flex-row items-center mb-2">
                            <Ionicons
                              name="time-outline"
                              size={14}
                              color={isLocked ? "#CBD5E1" : "#94A3B8"}
                            />
                            <Text
                              className={`ml-1 text-sm ${
                                isLocked ? "text-slate-400" : "text-slate-500"
                              }`}
                            >
                              {lesson.durationEstimation} min
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="items-end">
                        <View
                          className={`px-2 py-1 rounded-full mb-2 ${
                            lesson.conversationScripts.length === 0
                              ? "bg-slate-100"
                              : "bg-indigo-100"
                          }`}
                        >
                          <Text
                            className={`text-xs font-medium ${
                              lesson.conversationScripts.length === 0
                                ? "text-slate-500"
                                : "text-indigo-600"
                            }`}
                          >
                            {lesson.conversationScripts.length === 0
                              ? "Not started yet"
                              : `${lesson.conversationScripts.length} Conversation(s)`}
                          </Text>
                        </View>
                        <View className="items-end">
                          {lesson.conversationScripts.length > 0 && (
                            <>
                              <Text className="mb-1 text-xs text-slate-500">
                                Max Progress
                              </Text>
                              <View className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <View
                                  className={`h-full rounded-full ${getProgressColor(
                                    maxProgress
                                  )}`}
                                  style={{ width: `${maxProgress}%` }}
                                />
                              </View>
                              <Text
                                className={`text-xs font-medium mt-1 ${getProgressTextColor(
                                  maxProgress
                                )}`}
                              >
                                {maxProgress}%
                              </Text>
                            </>
                          )}
                        </View>
                      </View>
                    </View>
                    <View className="flex-row items-center justify-between mt-3">
                      {isLocked ? (
                        <Text className="text-sm text-slate-500">
                          Complete all lessons with 70% progress to unlock
                        </Text>
                      ) : (
                        <TouchableOpacity
                          onPress={() => toggleLesson(lesson.id)}
                          className="flex-row items-center"
                        >
                          <Text className="mr-1 text-sm text-slate-600">
                            {expandedLessons[lesson.id] ? "Hide" : "Show"}{" "}
                            conversations
                          </Text>
                          <Ionicons
                            name={
                              expandedLessons[lesson.id]
                                ? "chevron-up"
                                : "chevron-down"
                            }
                            size={14}
                            color="#64748B"
                          />
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => navigateToLesson(lesson.id)}
                        className={`flex-row items-center ${
                          isLocked ? "bg-slate-200" : "bg-indigo-50"
                        } px-2.5 py-1 rounded-lg`}
                      >
                        <Text
                          className={`text-xs font-medium ${
                            isLocked ? "text-slate-500" : "text-indigo-600"
                          }`}
                        >
                          {isLocked ? "View Locked" : "Details"}
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={12}
                          color={isLocked ? "#94A3B8" : "#4F46E5"}
                          className="ml-0.5"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {expandedLessons[lesson.id] && (
                    <View className="px-4 pb-4">
                      {lesson.conversationScripts.length > 0 ? (
                        <View className="pt-4 border-t border-slate-100">
                          {conversationPairs.map((pair, pairIndex) => (
                            <View
                              key={pairIndex}
                              className="flex-row mb-3 last:mb-0"
                            >
                              {pair.map((script, index) => (
                                <View
                                  key={script.id}
                                  style={{ width: (screenWidth - 56) / 2 }}
                                  className={index === 0 ? "pr-2" : "pl-2"}
                                >
                                  <TouchableOpacity
                                    onPress={() =>
                                      navigateToConversation(
                                        lesson.id,
                                        script.id
                                      )
                                    }
                                    className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 active:bg-slate-100 mb-2"
                                  >
                                    <View className="flex-row items-center justify-between mb-3">
                                      <View className="flex-row items-center">
                                        <View className="items-center justify-center w-6 h-6 mr-2 bg-indigo-100 rounded-full">
                                          <Text className="text-xs font-medium text-indigo-600">
                                            {pairIndex * 2 + index + 1}
                                          </Text>
                                        </View>
                                        <Text className="text-sm font-medium text-slate-700">
                                          Conversation
                                        </Text>
                                      </View>
                                      <Ionicons
                                        name="arrow-forward-circle"
                                        size={20}
                                        color="#4F46E5"
                                      />
                                    </View>
                                    <View className="flex-row items-center">
                                      <View className="flex-1 h-1.5 bg-slate-200 rounded-full mr-3 overflow-hidden">
                                        <View
                                          className={`h-full rounded-full ${getProgressColor(
                                            script.progress
                                          )}`}
                                          style={{
                                            width: `${script.progress}%`,
                                          }}
                                        />
                                      </View>
                                      <Text
                                        className={`text-xs font-semibold ${getProgressTextColor(
                                          script.progress
                                        )}`}
                                      >
                                        {script.progress}%
                                      </Text>
                                    </View>
                                  </TouchableOpacity>
                                </View>
                              ))}
                              {pair.length === 1 && (
                                <View
                                  style={{ width: (screenWidth - 56) / 2 }}
                                  className="pl-2"
                                />
                              )}
                            </View>
                          ))}
                        </View>
                      ) : (
                        <Text className="pt-3 text-sm italic border-t text-slate-500 border-slate-100">
                          No conversations available yet
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              );
            })
          ) : (
            <View className="items-center justify-center flex-1 py-8">
              <View className="items-center justify-center w-16 h-16 mb-4 rounded-full bg-slate-100">
                <Ionicons name="book-outline" size={32} color="#94A3B8" />
              </View>
              <Text className="mb-2 text-lg font-semibold text-slate-800">
                No Lessons Available
              </Text>
              <Text className="text-sm text-slate-500 text-center max-w-[240px]">
                There are no lessons available for this level yet
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default Lesson;
