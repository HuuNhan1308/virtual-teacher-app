import {
  View,
  Dimensions,
  Platform,
  Text
} from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { getRoadmapByLevel } from "@/services/lessonPlanService";
import { LessonPlan } from "@/types/DB/LessonPlan.model";
import { ApiResponse } from "@/types/ApiResponse.model";
import {
  ScrollView,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { router, useFocusEffect } from "expo-router";
import { getMyAccount } from "@/services/userServices";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  LevelTabs,
  LessonItem,
  EmptyLessonState,
  LoadingLessonState,
  ErrorLessonState
} from "@/components/lesson";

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

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Refresh user profile to get updated level
      getUserProfile();

      return () => {}; // cleanup function
    }, [])
  );

  useEffect(() => {
    getUserProfile();
  }, []);

  useEffect(() => {
    if (selectedLevel && selectedLevel !== "") {
      fetchRoadmap(selectedLevel);
    }
  }, [selectedLevel]);

  // Update selectedLevel when userMaxLevel changes (after level up)
  useEffect(() => {
    console.log("userMaxLevel", userMaxLevel);
    console.log("selectedLevel", selectedLevel);  
    if (userMaxLevel && userMaxLevel !== selectedLevel) {
      setSelectedLevel(userMaxLevel);
    }
  }, [userMaxLevel]);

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
        setRoadmap(res.data);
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

  const isLastLessonAndLocked = (
    lesson: LessonPlan,
    allLessons: LessonPlan[]
  ) => {
    // Skip check if not on current user level
    if (selectedLevel !== userMaxLevel) return false;

    // Sort lessons by title to ensure consistent ordering
    const sortedLessons = [...allLessons]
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

    router.push({
      pathname: "/lesson-detail",
      params: {
        lessonId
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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-slate-50">

        {/* Level Tabs */}
        <LevelTabs 
          levels={LEVELS}
          selectedLevel={selectedLevel}
          userMaxLevel={userMaxLevel}
          isLoading={isProfileLoading}
          onSelectLevel={setSelectedLevel}
        />

        {/* Lesson List */}
        <ScrollView
          className="flex-1 px-4 pt-2"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: tabBarHeight + 20 }} // Added padding to ensure content is visible
        >
          {isLoading || isProfileLoading ? (
            <LoadingLessonState />
          ) : error ? (
            <ErrorLessonState 
              errorMessage={error} 
              onRetry={() => fetchRoadmap(selectedLevel)} 
            />
          ) : roadmap.length > 0 ? (
            roadmap.map((lesson) => {
              const isLocked = isLastLessonAndLocked(lesson, roadmap);
              return (
                <LessonItem
                  key={lesson.id}
                  lesson={lesson}
                  isLocked={isLocked}
                  expanded={!!expandedLessons[lesson.id]}
                  onToggle={toggleLesson}
                  onNavigateToLesson={navigateToLesson}
                  onNavigateToConversation={navigateToConversation}
                />
              );
            })
          ) : (
            <EmptyLessonState />
          )}
        </ScrollView>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default Lesson;
