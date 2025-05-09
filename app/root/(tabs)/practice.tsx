import React, { useState, useRef, useEffect } from "react";
import { View, Text, Animated, TouchableOpacity, SafeAreaView } from "react-native";
import { LearningStatusSection } from "@/components";
import { TopicsPracticeSection } from "@/components";
import { Account } from "@/types";
import { getMyAccount, getStreak } from "@/services/userServices";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native";


const Practice = () => {
    const [account, setAccount] = useState<Account | null>(null);
    const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        const fetchData = async () => {
          try {
       
            // Fetch streak data
            try {
              // Fetch account data
              const accountResponse = await getMyAccount();
              if (accountResponse.statusCode === 200) {
                setAccount(accountResponse.data);
              }
    
              // Fetch streak data
              const streakResponse = await getStreak();
              console.log('streakResponse', streakResponse)
                setStreak(streakResponse?.data?.streak || 0);
            } catch (streakErr) {
              console.error("Streak Fetch Error:", streakErr);
              // Don't set an error for the whole page, just default to 0 streak
            }
    
            // Start animation once data is loaded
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
          } catch (err) {
            console.error("Profile Fetch Error:", err);
            setError("Failed to load profile data");
          } finally {
            setLoading(false);
          }
        };
    
        fetchData();
      }, []);

  if (error || !account) {
    return (
      <View className="items-center justify-center flex-1 bg-gradient-to-b from-blue-50 to-white">
        <Ionicons name="alert-circle-outline" size={60} color="#EF4444" />
        <Text className="mt-4 text-xl text-red-500 font-JakartaSemiBold">
          {error || "Profile not found"}
        </Text>
        <TouchableOpacity
          onPress={() => router.replace("/setup/welcome")}
          className="px-6 py-3 mt-6 bg-blue-500 rounded-full"
        >
          <Text className="text-white font-JakartaSemiBold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <View className="flex-1 px-2 py-4">
        <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
            >
            <LearningStatusSection 
                        account={account} 
                        fadeAnim={fadeAnim} 
                        slideAnim={slideAnim}
                        streak={streak}
            />
            <TopicsPracticeSection fadeAnim={fadeAnim} slideAnim={slideAnim} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default Practice;
