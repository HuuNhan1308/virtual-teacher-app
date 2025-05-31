import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { LessonPlan } from "@/types/DB/LessonPlan.model";

interface LessonItemProps {
  lesson: LessonPlan;
  isLocked: boolean;
  expanded: boolean;
  onToggle: (lessonId: string) => void;
  onNavigateToLesson: (lessonId: string) => void;
  onNavigateToConversation: (lessonId: string, conversationId: string) => void;
}

const LessonItem = ({
  lesson,
  isLocked,
  expanded,
  onToggle,
  onNavigateToLesson,
  onNavigateToConversation
}: LessonItemProps) => {
  const screenWidth = Dimensions.get("window").width;
  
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

  const maxProgress = getMaxProgress(lesson.conversationScripts);
  const conversationPairs = getConversationPairs(lesson.conversationScripts);

  return (
    <View
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        marginBottom: 16,
        opacity: isLocked ? 0.7 : 1,
      }}
      className={`bg-white border rounded-xl border-slate-100 ${isLocked ? "border-slate-300" : ""}`}
    >
      <View className="p-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center flex-wrap">
              <Text
                className={`mb-1 text-lg font-semibold ${isLocked ? "text-slate-500" : "text-slate-800"}`}
                numberOfLines={2}
              >
                {lesson.title}
              </Text>
              {isLocked && (
                <View className="ml-2 mb-1">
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
                className={`${isLocked ? "bg-slate-400" : "bg-indigo-600"} px-2 py-0.5 rounded mr-2 mb-2`}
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
                className={`mb-2 mr-2 text-sm ${isLocked ? "text-slate-500" : "text-slate-600"}`}
                numberOfLines={1}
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
                  className={`ml-1 text-sm ${isLocked ? "text-slate-400" : "text-slate-500"}`}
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
            <View className="flex-1 mr-2">
              <Text className="text-sm text-slate-500" numberOfLines={2}>
                Complete all lessons with 70% progress to unlock
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => onToggle(lesson.id)}
              className="flex-row items-center"
            >
              <Text className="mr-1 text-sm text-slate-600">
                {expanded ? "Hide" : "Show"}{" "}
                conversations
              </Text>
              <Ionicons
                name={expanded ? "chevron-up" : "chevron-down"}
                size={14}
                color="#64748B"
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => onNavigateToLesson(lesson.id)}
            className={`flex-row items-center ${
              isLocked ? "bg-slate-200" : "bg-indigo-50"
            } px-2.5 py-1 rounded-lg`}
            disabled={isLocked}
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

      {expanded && (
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
                        onPress={() => onNavigateToConversation(lesson.id, script.id)}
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
};

export default LessonItem; 