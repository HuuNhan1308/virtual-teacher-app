import { View, Text, TouchableOpacity, Dimensions, ActivityIndicator } from "react-native"
import React, { useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { getMyRoadmap, getRoadmapByLevel } from "@/services/lessonPlanService"
import { LessonPlan } from "@/types/LessonPlan.model"
import { ApiResponse } from "@/types/ApiResponse.model"
import { ScrollView, GestureHandlerRootView } from "react-native-gesture-handler"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"

const LEVELS = [
    { id: 'A1', name: 'Beginner' },
    { id: 'A2', name: 'Elementary' },
    { id: 'B1', name: 'Intermediate' },
    { id: 'B2', name: 'Upper Intermediate' },
    { id: 'C1', name: 'Advanced' },
    { id: 'C2', name: 'Mastery' }
]

const Lesson = () => {
    const [roadmap, setRoadmap] = useState<LessonPlan[]>([])
    const [expandedLessons, setExpandedLessons] = useState<{ [key: string]: boolean }>({})
    const [selectedLevel, setSelectedLevel] = useState('A1')
    const [userMaxLevel, setUserMaxLevel] = useState('B1') // This should come from user profile
    const [isLoading, setIsLoading] = useState(false)
    const screenWidth = Dimensions.get('window').width

    useEffect(() => {
        fetchRoadmap(selectedLevel)
    }, [selectedLevel])

    // Set initial level based on first lesson's level
    useEffect(() => {
        if (roadmap.length > 0) {
            const firstLessonLevel = roadmap[0].level
            setSelectedLevel(firstLessonLevel)
        }
    }, [roadmap])

    const fetchRoadmap = async (level: string) => {
        try {
            setIsLoading(true)
            const res = await getRoadmapByLevel(level) as ApiResponse<LessonPlan[]>
            if (res.statusCode === 200) {
                const sortedLessons = [...res.data].sort((a, b) => 
                    a.title.localeCompare(b.title)
                )
                setRoadmap(sortedLessons)
            } else {
                throw new Error("Failed to fetch roadmap")
            }
        } catch (error) {
            console.error("Error fetching roadmap:", error)
            setRoadmap([])
        } finally {
            setIsLoading(false)
        }
    }

    const isLevelLocked = (levelId: string) => {
        const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
        const userMaxIndex = levels.indexOf(userMaxLevel)
        const levelIndex = levels.indexOf(levelId)
        return levelIndex > userMaxIndex
    }

    const toggleLesson = (lessonId: string) => {
        setExpandedLessons(prev => ({
            ...prev,
            [lessonId]: !prev[lessonId]
        }))
    }

    const navigateToLesson = (lessonId: string) => {
        const dataLesson = roadmap.filter((lesson) => lesson.id === lessonId)
        router.push({
            pathname: '(lesson)/lesson-detail',
            params: {
                data: JSON.stringify(dataLesson)  
            },
        })
    }

    const navigateToConversation = (lessonId: string, conversationId: string) => {
        router.push(`/(lesson)/${lessonId}/conversation/${conversationId}`)
    }

    const getMaxProgress = (scripts: any[]) => {
        if (scripts.length === 0) return 0
        return Math.max(...scripts.map(script => script.progress))
    }

    const getProgressColor = (progress: number) => {
        if (progress === 0) return 'bg-slate-300'
        if (progress < 50) return 'bg-yellow-400'
        if (progress < 100) return 'bg-blue-400'
        return 'bg-green-500'
    }

    const getProgressTextColor = (progress: number) => {
        if (progress === 0) return 'text-slate-600'
        if (progress < 50) return 'text-yellow-600'
        if (progress < 100) return 'text-blue-600'
        return 'text-green-600'
    }

    const getConversationPairs = (conversations: any[]) => {
        const pairs = []
        for (let i = 0; i < conversations.length; i += 2) {
            pairs.push(conversations.slice(i, i + 2))
        }
        return pairs
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaView className="flex-1 bg-slate-50">
                <View className="p-4 bg-white border-b border-slate-200">
                    <Text className="text-2xl font-bold text-slate-800">
                        My Learning Path
                    </Text>
                    <Text className="text-sm text-slate-500 mt-1">
                        Track your progress through lessons
                    </Text>
                </View>

                {/* Level Tabs */}
                <View className="bg-white border-b border-slate-200">
                    <View className="flex-row px-4 py-2">
                        {LEVELS.map((level) => {
                            const isLocked = isLevelLocked(level.id)
                            const isSelected = selectedLevel === level.id
                            return (
                                <TouchableOpacity
                                    key={level.id}
                                    onPress={() => !isLocked && setSelectedLevel(level.id)}
                                    className={`h-9 w-[80px] rounded-lg mr-2 items-center justify-center ${
                                        isSelected 
                                            ? 'bg-indigo-600' 
                                            : isLocked 
                                                ? 'bg-slate-50' 
                                                : 'bg-white border border-slate-100'
                                    }`}
                                    disabled={isLocked}
                                >
                                    <Text className={`text-sm font-semibold leading-none ${
                                        isSelected 
                                            ? 'text-white' 
                                            : isLocked 
                                                ? 'text-slate-400' 
                                                : 'text-slate-700'
                                    }`}>
                                        {level.id}
                                    </Text>
                                    <Text className={`text-[10px] mt-1 leading-none ${
                                        isSelected 
                                            ? 'text-white/80' 
                                            : isLocked 
                                                ? 'text-slate-400' 
                                                : 'text-slate-500'
                                    }`}>
                                        {level.name}
                                    </Text>
                                    {isLocked && (
                                        <View className="absolute top-1.5 right-1.5">
                                            <Ionicons 
                                                name="lock-closed" 
                                                size={8} 
                                                color="#94A3B8"
                                            />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </View>
                
                <ScrollView 
                    className="flex-1 px-4 pt-2"
                    showsVerticalScrollIndicator={false}
                >
                    {isLoading ? (
                        <View className="flex-1 items-center justify-center py-8">
                            <ActivityIndicator size="large" color="#4F46E5" />
                            <Text className="text-sm text-slate-500 mt-4">
                                Loading lessons...
                            </Text>
                        </View>
                    ) : roadmap.length > 0 ? (
                        roadmap.map((lesson) => {
                            const maxProgress = getMaxProgress(lesson.conversationScripts)
                            const conversationPairs = getConversationPairs(lesson.conversationScripts)
                            
                            return (
                                <View 
                                    key={lesson.id} 
                                    className="mb-4 bg-white rounded-xl shadow-sm border border-slate-100"
                                >
                                    <View className="p-4">
                                        <View className="flex-row items-start justify-between">
                                            <View className="flex-1 mr-3">
                                                <Text className="text-lg font-semibold text-slate-800 mb-1">
                                                    {lesson.title}
                                                </Text>
                                                <View className="flex-row items-center flex-wrap">
                                                    <View className="bg-indigo-600 px-2 py-0.5 rounded mr-2 mb-2">
                                                        <Text className="text-xs font-medium text-white">
                                                            {lesson.level}
                                                        </Text>
                                                    </View>
                                                    <Text className="text-sm text-slate-600 mr-2 mb-2">
                                                        {lesson.topic}
                                                    </Text>
                                                    <View className="flex-row items-center mb-2">
                                                        <Ionicons name="time-outline" size={14} color="#94A3B8" />
                                                        <Text className="text-sm text-slate-400 ml-1">
                                                            {lesson.durationEstimation} min
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>
                                            <View className="items-end">
                                                <View className={`px-2 py-1 rounded-full mb-2 ${lesson.conversationScripts.length === 0 ? "bg-slate-100" : "bg-indigo-100"}`}>
                                                    <Text className={`text-xs font-medium ${lesson.conversationScripts.length === 0 ? "text-slate-500" : "text-indigo-600"}`}>
                                                        {lesson.conversationScripts.length === 0 ? "Not started yet" : `${lesson.conversationScripts.length} Conversation(s)`}
                                                    </Text>
                                                </View>
                                                <View className="items-end">
                                                    {lesson.conversationScripts.length > 0 && (
                                                        <>
                                                            <Text className="text-xs text-slate-500 mb-1">Max Progress</Text>
                                                            <View className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                                <View 
                                                                    className={`h-full rounded-full ${getProgressColor(maxProgress)}`}
                                                                    style={{ width: `${maxProgress}%` }}
                                                                />
                                                            </View>
                                                            <Text className={`text-xs font-medium mt-1 ${getProgressTextColor(maxProgress)}`}>
                                                                {maxProgress}%
                                                            </Text>
                                                        </>
                                                    )}
                                                </View>
                                            </View>
                                        </View>
                                        <View className="flex-row items-center justify-between mt-3">
                                            <TouchableOpacity 
                                                onPress={() => toggleLesson(lesson.id)}
                                                className="flex-row items-center"
                                            >
                                                <Text className="text-sm text-slate-600 mr-1">
                                                    {expandedLessons[lesson.id] ? "Hide" : "Show"} conversations
                                                </Text>
                                                <Ionicons 
                                                    name={expandedLessons[lesson.id] ? "chevron-up" : "chevron-down"} 
                                                    size={14} 
                                                    color="#64748B"
                                                />
                                            </TouchableOpacity>
                                            <TouchableOpacity 
                                                onPress={() => navigateToLesson(lesson.id)}
                                                className="flex-row items-center bg-indigo-50 px-2.5 py-1 rounded-lg"
                                            >
                                                <Text className="text-xs font-medium text-indigo-600">
                                                    Details
                                                </Text>
                                                <Ionicons name="arrow-forward" size={12} color="#4F46E5" className="ml-0.5" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    
                                    {expandedLessons[lesson.id] && (
                                        <View className="px-4 pb-4">
                                            {lesson.conversationScripts.length > 0 ? (
                                                <View>
                                                    {conversationPairs.map((pair, pairIndex) => (
                                                        <View key={pairIndex} className="flex-row mb-2 last:mb-0">
                                                            {pair.map((script, index) => (
                                                                <View 
                                                                    key={script.id} 
                                                                    style={{ width: (screenWidth - 48) / 2 }}
                                                                    className={index === 0 ? "pr-1" : "pl-1"}
                                                                >
                                                                    <TouchableOpacity 
                                                                        onPress={() => navigateToConversation(lesson.id, script.id)}
                                                                        className="bg-slate-50 rounded-lg p-3 border border-slate-200 active:bg-slate-100"
                                                                    >
                                                                        <View className="flex-row items-center justify-between mb-2">
                                                                            <Text className="text-sm font-medium text-slate-700">
                                                                                Conversation {pairIndex * 2 + index + 1}
                                                                            </Text>
                                                                            <Ionicons name="arrow-forward-circle" size={16} color="#4F46E5" />
                                                                        </View>
                                                                        <View className="flex-row items-center">
                                                                            <View className="flex-1 h-1 bg-slate-200 rounded mr-2">
                                                                                <View 
                                                                                    className={`h-full rounded ${getProgressColor(script.progress)}`}
                                                                                    style={{ width: `${script.progress}%` }}
                                                                                />
                                                                            </View>
                                                                            <Text className={`text-xs font-medium ${getProgressTextColor(script.progress)}`}>
                                                                                {script.progress}%
                                                                            </Text>
                                                                        </View>
                                                                    </TouchableOpacity>
                                                                </View>
                                                            ))}
                                                            {pair.length === 1 && (
                                                                <View style={{ width: (screenWidth - 48) / 2 }} className="pl-1" />
                                                            )}
                                                        </View>
                                                    ))}
                                                </View>
                                            ) : (
                                                <Text className="text-sm text-slate-500 italic">
                                                    No conversations available yet
                                                </Text>
                                            )}
                                        </View>
                                    )}
                                </View>
                            )
                        })
                    ) : (
                        <View className="flex-1 items-center justify-center py-8">
                            <View className="w-16 h-16 bg-slate-100 rounded-full items-center justify-center mb-4">
                                <Ionicons name="book-outline" size={32} color="#94A3B8" />
                            </View>
                            <Text className="text-lg font-semibold text-slate-800 mb-2">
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
    )
}

export default Lesson

