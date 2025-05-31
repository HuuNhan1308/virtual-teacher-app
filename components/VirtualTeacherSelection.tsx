import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Animated,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { Audio } from "expo-av";
import { VirtualTeacher } from "@/types";
import { getAllTeachers } from "@/services/teacherServices";
import { Ionicons } from "@expo/vector-icons";

// Define gender-based color schemes
export const colorSchemes = {
  male: {
    primary: "bg-blue-600",
    secondary: "bg-indigo-50",
    border: "border-blue-400",
    text: "text-blue-700",
    light: "text-blue-500",
    active: "bg-blue-600",
    inactive: "bg-blue-600",
    button: "bg-blue-600",
  },
  female: {
    primary: "bg-pink-500",
    secondary: "bg-rose-50",
    border: "border-pink-400",
    text: "text-pink-700",
    light: "text-pink-500",
    active: "bg-pink-500",
    inactive: "bg-pink-500",
    button: "bg-pink-500",
  },
};

// Define shadows using StyleSheet to avoid warnings
const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  selectedCardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  speakerShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  animatedView: {
    // Empty style object for the animated view
  },
  fixedSelectedTeacher: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  headerContainer: {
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
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 2,
  },
  fixedButton: {
    position: "absolute",
    bottom: 40,
    left: 16,
    right: 16,
    paddingVertical: 12,
  },
  buttonContent: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});

const VirtualTeacherSelection = ({
  onSelectTeacher,
}: {
  onSelectTeacher: (teacher: VirtualTeacher) => void;
}) => {
  const [teachers, setTeachers] = useState<VirtualTeacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<VirtualTeacher | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Added animations for consistency with other screens
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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
        const response = await getAllTeachers();
        var teachersData = response?.results || [];
        teachersData = teachersData.sort((a, b) => a.isMale ? -1 : 1);
        setTeachers(teachersData);

        // Set the first teacher as selected by default
        if (teachersData.length > 0) {
          setSelectedTeacher(teachersData[0]);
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

  const handleSelectTeacher = (teacher: VirtualTeacher) => {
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

  // Add this function to get dynamic header style
  const getHeaderStyle = () => {
    const baseColor = selectedTeacher?.isMale ? "#2563eb" : "#ec4899"; // blue-600 for male, pink-500 for female
    return [
      styles.headerContainer,
      styles.headerShadow,
      { backgroundColor: baseColor }
    ];
  };

  const renderTeacherItem = ({ item }: { item: VirtualTeacher }) => {
    const isSelected = selectedTeacher?.id === item.id;
    const colorScheme = getColorScheme(item.isMale);

    const cardStyle = [
      styles.teacherCard,
      styles.cardShadow,
      isSelected
        ? { borderColor: item.isMale ? "#93c5fd" : "#fbcfe8" }
        : { borderColor: "transparent" },
      isSelected
        ? { backgroundColor: item.isMale ? "#eef2ff" : "#fdf2f8" }
        : { backgroundColor: "white" },
    ];

    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={() => handleSelectTeacher(item)}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center">
          <View className="relative">
            <View
              className={`w-14 h-14 rounded-full justify-center items-center mr-3 ${colorScheme.primary}`}
            >
              <Text className="text-xl font-bold text-white font-JakartaBold">
                {item.name.charAt(0)}
              </Text>
            </View>
            {isSelected && (
              <View className="absolute flex items-center justify-center w-6 h-6 bg-green-500 border-2 border-white rounded-full -right-1 -top-1">
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
            )}
          </View>
          <View className="flex-1">
            <View className="mb-0.5 flex-row items-center">
              <Text className="mr-2 text-base font-bold font-JakartaSemiBold">
                {item.name}
              </Text>
              <View
                className={`px-2 py-0.5 rounded-full ${
                  item.isMale ? "bg-blue-100" : "bg-pink-100"
                }`}
              >
                <Text
                  className={`text-xs font-JakartaMedium ${
                    item.isMale ? "text-blue-700" : "text-pink-700"
                  }`}
                >
                  {item.isMale ? "Male" : "Female"}
                </Text>
              </View>
            </View>
            <View className="flex-row flex-wrap">
              {/* {item?.description?.split(",").map((desc, index) => ( */}
                <View key={item.description}>
                  <Text className="text-xs text-gray-600 font-JakartaMedium">
                    {item.description}
                  </Text>
                </View>

              {/* ))} */}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View className="items-center justify-center flex-1 bg-gradient-to-b from-blue-50 to-white">
        <Text className="text-xl text-gray-600 font-JakartaMedium">
          Loading teachers...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <View className="flex-1">
        <View style={getHeaderStyle()}>
          <TouchableOpacity
            onPress={() => onSelectTeacher(selectedTeacher as VirtualTeacher)}
            className="absolute p-2 rounded-full right-4 top-6 bg-white/20"
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text className="mb-2 text-3xl font-bold text-center text-white font-JakartaBold">
            Virtual Teacher
          </Text>
          <Text className="text-center text-white opacity-80 font-JakartaRegular">
            Select your preferred voice assistant
          </Text>
        </View>

        {selectedTeacher && (
          <Animated.View
            style={[
              styles.fixedSelectedTeacher,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text
                  className={`text-xs font-semibold mb-0.5 ${
                    getColorScheme(selectedTeacher.isMale).light
                  } font-JakartaSemiBold`}
                >
                  SELECTED TEACHER
                </Text>
                <Text className="text-xl font-bold font-JakartaBold">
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
                  <Ionicons
                    name={isPlaying ? "volume-high" : "volume-medium"}
                    size={24}
                    color="white"
                  />
                </TouchableOpacity>
              </Animated.View>
            </View>

            <View className="p-3 mb-3 rounded-xl bg-gray-50">
              <Text className="text-sm leading-relaxed text-gray-700 font-JakartaRegular">
                {selectedTeacher.description}
              </Text>
            </View>

            <View className="flex-row justify-between">
              <View className="flex-row items-center">
                <Ionicons
                  name={selectedTeacher.isMale ? "male" : "female"}
                  size={16}
                  color={selectedTeacher.isMale ? "#3B82F6" : "#EC4899"}
                  style={{ marginRight: 4 }}
                />
                <Text className="text-xs text-gray-600 font-JakartaMedium">
                  {selectedTeacher.isMale ? "Male Voice" : "Female Voice"}
                </Text>
              </View>
            </View>
          </Animated.View>
        )}

        <ScrollView className="flex-1 px-4 mb-24">
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <View className="flex-row items-center justify-between">
              <Text className="px-1 mb-3 text-lg font-bold text-gray-700 font-JakartaSemiBold">
                Available Teachers ({teachers.length})
              </Text>
              <View className="px-2 py-1 bg-blue-100 rounded-full">
                <Text className="text-xs text-blue-700 font-JakartaMedium">
                  Tap to select
                </Text>
              </View>
            </View>

            <FlatList
              data={teachers}
              renderItem={renderTeacherItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 30 }}
              scrollEnabled={false}
            />
          </Animated.View>
        </ScrollView>

        {/* Fixed button at the bottom */}
        <Animated.View style={[styles.fixedButton, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={[
              styles.buttonContent,
              styles.buttonShadow,
              {
                backgroundColor: selectedTeacher
                  ? selectedTeacher.isMale
                    ? "#2563eb"
                    : "#ec4899"
                  : "#9ca3af",
              },
            ]}
            onPress={handleConfirmSelection}
            activeOpacity={0.8}
            disabled={!selectedTeacher}
          >
            <Text className="mr-2 text-lg font-bold text-white font-JakartaSemiBold">
              Continue with {selectedTeacher?.name || "Selected Teacher"}
            </Text>
            <Ionicons name="arrow-forward" size={22} color="white" />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default VirtualTeacherSelection;
