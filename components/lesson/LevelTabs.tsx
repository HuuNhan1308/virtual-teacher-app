import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from "@expo/vector-icons";

interface LevelTabsProps {
  levels: { id: string; name: string }[];
  selectedLevel: string;
  userMaxLevel: string;
  isLoading: boolean;
  onSelectLevel: (level: string) => void;
}

const LevelTabs = ({ 
  levels, 
  selectedLevel, 
  userMaxLevel, 
  isLoading, 
  onSelectLevel 
}: LevelTabsProps) => {
  
  const isLevelLocked = (levelId: string) => {
    if (!userMaxLevel) return true;

    const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
    const userMaxIndex = levels.indexOf(userMaxLevel);
    const levelIndex = levels.indexOf(levelId);

    return userMaxIndex === -1 || levelIndex > userMaxIndex;
  };

  return (
    <View className="bg-white border-b border-slate-200">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        className="py-3"
      >
        {isLoading ? (
          <View className="flex-row items-center justify-center w-full h-[52px]">
            <ActivityIndicator size="small" color="#4F46E5" />
            <Text className="ml-2 text-sm text-slate-500">
              Loading levels...
            </Text>
          </View>
        ) : (
          levels.map((level) => {
            const isLocked = isLevelLocked(level.id);
            const isSelected = selectedLevel === level.id;
            const isCurrentLevel = userMaxLevel === level.id;
            return (
              <TouchableOpacity
                key={level.id}
                onPress={() => !isLocked && onSelectLevel(level.id)}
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
  );
};

export default LevelTabs; 