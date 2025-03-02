import { View, Text, FlatList, TouchableOpacity, ScrollView, Animated, SafeAreaView, StyleSheet } from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { Audio } from 'expo-av';
import { Teacher } from "@/types";

// Define a Teacher type for better type safety

// Define gender-based color schemes
const colorSchemes = {
  male: {
    primary: 'bg-blue-600',
    secondary: 'bg-indigo-50',
    border: 'border-blue-400',
    text: 'text-blue-700',
    light: 'text-blue-500',
    active: 'bg-blue-600',
    inactive: 'bg-blue-100',
    button: 'bg-blue-600',
  },
  female: {
    primary: 'bg-pink-500',
    secondary: 'bg-rose-50',
    border: 'border-pink-400',
    text: 'text-pink-700',
    light: 'text-pink-500',
    active: 'bg-pink-500',
    inactive: 'bg-pink-100',
    button: 'bg-pink-500',
  }
};

// Define shadows using StyleSheet to avoid warnings
const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  selectedCardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  speakerShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  animatedView: {
    // Empty style object for the animated view
  },
  fixedSelectedTeacher: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    zIndex: 10,
  },
  headerContainer: {
    backgroundColor: '#9333ea', // purple-600
    paddingTop: 24,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 16,
  },
  teacherCard: {
    marginVertical: 6,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
  },
  fixedButton: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonContent: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  }
});

const VirtualTeacherSelection = ({ onSelectTeacher }: { onSelectTeacher: (teacher: Teacher) => void }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Start pulse animation for the speaker button when playing
  useEffect(() => {
    let pulseAnimation: Animated.CompositeAnimation;
    
    if (isPlaying) {
      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
    } else {
      pulseAnim.setValue(1);
    }

    return () => {
      if (pulseAnimation) {
        pulseAnimation.stop();
      }
    };
  }, [isPlaying, pulseAnim]);

  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/virtual-teacher/teacher", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        const teachersData = data?.results || [];
        setTeachers(teachersData);
        
        // Set the first teacher as selected by default
        if (teachersData.length > 0) {
          setSelectedTeacher(teachersData[0]);
        }
      } catch (error) {
        console.error("Error fetching teachers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();

    // Cleanup function to unload sound when component unmounts
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const handleSelectTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    // Stop any playing audio when selecting a new teacher
    if (sound && isPlaying) {
      stopSound();
    }
  };

  const handleConfirmSelection = () => {
    if (selectedTeacher) {
      // Stop any playing audio before proceeding
      if (sound && isPlaying) {
        stopSound();
      }
      onSelectTeacher(selectedTeacher);
    }
  };

  const playSound = async () => {
    if (!selectedTeacher) return;
    
    // Stop current sound if playing
    if (sound && isPlaying) {
      await stopSound();
      return;
    }

    try {
      // Load the sound
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: selectedTeacher.sample },
        { shouldPlay: true }
      );
      
      setSound(newSound);
      setIsPlaying(true);
      
      // When sound finishes playing
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error("Error playing sound:", error);
      setIsPlaying(false);
    }
  };

  const stopSound = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  };

  const getColorScheme = (isMale: boolean) => {
    return isMale ? colorSchemes.male : colorSchemes.female;
  };

  const renderTeacherItem = ({ item }: { item: Teacher }) => {
    const isSelected = selectedTeacher?.id === item.id;
    const colorScheme = getColorScheme(item.isMale);
    
    const cardStyle = [
      styles.teacherCard,
      styles.cardShadow,
      isSelected ? { borderColor: item.isMale ? '#93c5fd' : '#fbcfe8' } : { borderColor: 'transparent' },
      isSelected ? { backgroundColor: item.isMale ? '#eef2ff' : '#fdf2f8' } : { backgroundColor: 'white' }
    ];
    
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={() => handleSelectTeacher(item)}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center">
          <View className="relative">
            <View className={`w-[50px] h-[50px] rounded-full justify-center items-center mr-3 ${colorScheme.primary}`}>
              <Text className="text-white text-xl font-bold">
                {item.name.charAt(0)}
              </Text>
            </View>
            {isSelected && (
              <View className="absolute -top-1 -right-1 bg-green-500 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                <Text className="text-white text-xs font-bold">✓</Text>
              </View>
            )}
          </View>
          <View className="flex-1">
            <View className="flex-row items-center mb-0.5">
              <Text className="text-base font-bold mr-2">{item.name}</Text>
              <View className={`px-2 py-0.5 rounded-full ${item.isMale ? 'bg-blue-100' : 'bg-pink-100'}`}>
                <Text className={`text-xs ${item.isMale ? 'text-blue-700' : 'text-pink-700'}`}>
                  {item.isMale ? 'Male' : 'Female'}
                </Text>
              </View>
            </View>
            <Text className="text-xs text-gray-500 mb-1 italic">
              Code: {item.code}
            </Text>
            <Text className="text-xs text-gray-600" numberOfLines={1}>
              {item.description}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Text className="text-xl text-gray-600">Loading teachers...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1">
        <View style={[styles.headerContainer, styles.headerShadow]}>
          <Text className="text-3xl font-bold text-white text-center mb-2">
            Virtual Teacher
          </Text>
          <Text className="text-white text-center opacity-80">
            Select your preferred voice assistant
          </Text>
        </View>
        
        {selectedTeacher && (
          <View style={[styles.fixedSelectedTeacher, styles.selectedCardShadow]}>
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <Text className={`text-xs font-semibold mb-0.5 ${getColorScheme(selectedTeacher.isMale).light}`}>
                  SELECTED TEACHER
                </Text>
                <Text className="text-xl font-bold">
                  {selectedTeacher.name}
                </Text>
              </View>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <TouchableOpacity 
                  className={`w-12 h-12 rounded-full justify-center items-center ${
                    isPlaying 
                      ? getColorScheme(selectedTeacher.isMale).active 
                      : getColorScheme(selectedTeacher.isMale).inactive
                  }`}
                  style={styles.speakerShadow}
                  onPress={playSound}
                  activeOpacity={0.7}
                >
                  <Text className="text-xl">
                    {isPlaying ? '🔊' : '🔈'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
            
            <View className="bg-gray-50 p-3 rounded-xl mb-3">
              <Text className="text-sm text-gray-700 leading-relaxed">
                {selectedTeacher.description}
              </Text>
            </View>
            
            <View className="flex-row justify-between">
              <View className="flex-row items-center">
                <View className={`w-3 h-3 rounded-full mr-2 ${selectedTeacher.isMale ? 'bg-blue-500' : 'bg-pink-500'}`} />
                <Text className="text-xs text-gray-600">
                  {selectedTeacher.isMale ? 'Male Voice' : 'Female Voice'}
                </Text>
              </View>
              <Text className="text-xs text-gray-400">
                Code: {selectedTeacher.code}
              </Text>
            </View>
          </View>
        )}
        
        <ScrollView className="flex-1 px-4 mb-24">
          <Text className="text-lg font-bold text-gray-700 mb-3 px-1">
            Available Teachers ({teachers.length})
          </Text>
          
          <FlatList
            data={teachers}
            renderItem={renderTeacherItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 30 }}
            scrollEnabled={false}
          />
        </ScrollView>
        
        {/* Fixed button at the bottom */}
        <View style={styles.fixedButton}>
          <TouchableOpacity
            style={[
              styles.buttonContent,
              styles.buttonShadow,
              { backgroundColor: selectedTeacher 
                ? (selectedTeacher.isMale ? '#2563eb' : '#ec4899') 
                : '#9ca3af' 
              }
            ]}
            onPress={handleConfirmSelection}
            activeOpacity={0.8}
            disabled={!selectedTeacher}
          >
            <Text className="text-white font-bold text-lg mr-2">
              Continue with {selectedTeacher?.name || 'Selected Teacher'}
            </Text>
            <Text className="text-white text-xl">→</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default VirtualTeacherSelection;
