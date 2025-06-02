import { useEffect, useState } from "react";
import { getMyAccount, updateProfile } from "@/services/userServices";
import { VirtualTeacher, Account } from "@/types";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
  Animated,
  Platform,
} from "react-native";
import React, { useRef, useCallback } from "react";
import useAuthStore from "@/store/AuthStore";
import { router, useFocusEffect } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { getHobbies, getGoals } from "@/services/settingServices";
import { BlurView } from "expo-blur";
import { VirtualTeacherSelection } from "@/components";
import useLocalUserStore from "@/store/LocalUserStore";

const Profile = () => {
  const { logout } = useAuthStore();
  const { setAccountData, saveToStorage } = useLocalUserStore();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<{
    fullName: string;
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    teacher?: VirtualTeacher;
    level: string;
  } | null>(null);
  const [hobbiesModalVisible, setHobbiesModalVisible] = useState(false);
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [availableHobbies, setAvailableHobbies] = useState<
    { id: string; name: string; emoji: string }[]
  >([]);
  const [availableGoals, setAvailableGoals] = useState<
    { id: string; name: string; emoji: string }[]
  >([]);
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [savingChanges, setSavingChanges] = useState(false);
  const [ageModalVisible, setAgeModalVisible] = useState(false);
  const [lastEditedProfile, setLastEditedProfile] = useState<{
    fullName: string;
    hobbies: string;
    goals: string;
    isMale: boolean;
    age: string;
    teacher: VirtualTeacher;
    level: string;
  } | null>(null);
  const [teacherModalVisible, setTeacherModalVisible] = useState(false);

  const ageGroups = [
    {
      id: "1",
      value: "Under 18",
      emoji: "👶",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-100",
      textColor: "text-purple-500",
    },
    {
      id: "2",
      value: "18-24",
      emoji: "🎓",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-100",
      textColor: "text-blue-500",
    },
    {
      id: "3",
      value: "25-34",
      emoji: "💼",
      bgColor: "bg-green-50",
      borderColor: "border-green-100",
      textColor: "text-green-500",
    },
    {
      id: "4",
      value: "35+",
      emoji: "👨‍👩‍👧‍👦",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-100",
      textColor: "text-orange-500",
    },
    {
      id: "5",
      value: "Prefer not to say",
      emoji: "🤐",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-100",
      textColor: "text-gray-500",
    },
  ];

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const handleLogout = async () => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/setup/welcome");
        },
      },
    ]);
  };

  const insets = useSafeAreaInsets();

  // Calculate bottom padding to avoid content being hidden under the tab bar
  const tabBarHeight = Platform.OS === "ios" ? 50 + (insets.bottom || 12) : 60;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getMyAccount();
        if (response?.data) {
          setAccount(response.data);
          setAccountData(response.data);
          saveToStorage();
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

    fetchProfile();
  }, []);

  // Refresh profile data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Only refresh if component is already loaded to avoid overriding initial loading state
      if (!loading && account) {
        const refreshProfile = async () => {
          try {
            const response = await getMyAccount();
            if (response?.data) {
              setAccount(response.data);
              setAccountData(response.data);
              saveToStorage();
            }
          } catch (err) {
            console.error("Error refreshing profile:", err);
          }
        };
        refreshProfile();
      }
    }, [loading, account, setAccountData, saveToStorage])
  );

  useEffect(() => {
    const fetchHobbiesAndGoals = async () => {
      try {
        const hobbiesData = await getHobbies();
        const goalsData = await getGoals();

        const transformedHobbies = hobbiesData.map(
          (item: string, index: number) => {
            const [name, emoji] = item.split("//");
            return {
              id: (index + 1).toString(),
              name: name.trim(),
              emoji: emoji.trim(),
            };
          }
        );

        const transformedGoals = goalsData.map(
          (item: string, index: number) => {
            const [name, emoji] = item.split("//");
            return {
              id: (index + 1).toString(),
              name: name.trim(),
              emoji: emoji.trim(),
            };
          }
        );

        setAvailableHobbies(transformedHobbies);
        setAvailableGoals(transformedGoals);
      } catch (error) {
        console.error("Error fetching hobbies and goals:", error);
      }
    };

    fetchHobbiesAndGoals();
  }, []);

  useEffect(() => {
    if (account && editedProfile && isEditing) {
      // Only initialize these when entering edit mode, not on every editedProfile change
      if (selectedHobbies.length === 0) {
        const currentHobbies = editedProfile.hobbies.split(", ");
        const selectedHobbiesIds = availableHobbies
          .filter((hobby) => currentHobbies.includes(hobby.name))
          .map((hobby) => hobby.id);
        setSelectedHobbies(selectedHobbiesIds);
      }

      if (selectedGoals.length === 0) {
        const currentGoals = editedProfile.goals.split(", ");
        const selectedGoalsIds = availableGoals
          .filter((goal) => currentGoals.includes(goal.name))
          .map((goal) => goal.id);
        setSelectedGoals(selectedGoalsIds);
      }
    }
  }, [account, editedProfile, availableHobbies, availableGoals, isEditing]);

  const handleEdit = () => {
    if (account) {
      // Always start with a fresh copy of the profile data
      setEditedProfile({
        fullName: account.profile?.fullName || "",
        hobbies: account.profile?.hobbies || "",
        goals: account.profile?.goals || "",
        isMale: account.profile?.isMale || false,
        age: account.profile?.age || "",
        teacher: account.profile?.virtualTeacher,
        level: account.profile?.level || "",
      });
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    if (!editedProfile) return;
    try {
      setSavingChanges(true);
      const response = await updateProfile({
        fullName: editedProfile.fullName,
        hobbies: editedProfile.hobbies,
        goals: editedProfile.goals,
        isMale: editedProfile.isMale,
        age: editedProfile.age,
        virtualTeacherId: editedProfile.teacher?.id,
        level: editedProfile.level,
      });
      if (response.statusCode === 200) {
        const updatedAccount = await getMyAccount();
        console.log("updatedAccount", updatedAccount.data);
        
        // Update the local state
        if (updatedAccount?.data) {
          setAccount(updatedAccount.data);
          setAccountData(updatedAccount.data);
          saveToStorage();
        }

        setIsEditing(false);
        setLastEditedProfile(null); // Clear stored edits after saving
        Alert.alert("Success", "Profile updated successfully");
      }
    } catch (err) {
      console.error("Update Error:", err);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setSavingChanges(false);
    }
  };

  const handleCancel = () => {
    // Check if there are changes
    if (editedProfile) {
      Alert.alert(
        "Discard Changes",
        "Are you sure you want to discard all changes?",
        [
          {
            text: "Continue Editing",
            style: "cancel",
          },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => {
              // Only discard changes after user confirms
              setEditedProfile(null);
              setLastEditedProfile(null);
              setSelectedHobbies([]);
              setSelectedGoals([]);
              setIsEditing(false);
            },
          },
        ]
      );
    } else {
      // If no changes, just exit edit mode
      setIsEditing(false);
    }
  };

  const openHobbiesModal = () => {
    // Sync selected hobbies with current editedProfile hobbies before opening modal
    if (editedProfile) {
      const currentHobbies = editedProfile.hobbies.split(", ");
      const selectedHobbiesIds = availableHobbies
        .filter((hobby) => currentHobbies.includes(hobby.name))
        .map((hobby) => hobby.id);
      setSelectedHobbies(selectedHobbiesIds);
    }
    setHobbiesModalVisible(true);
  };

  const openGoalsModal = () => {
    // Sync selected goals with current editedProfile goals before opening modal
    if (editedProfile) {
      const currentGoals = editedProfile.goals.split(", ");
      const selectedGoalsIds = availableGoals
        .filter((goal) => currentGoals.includes(goal.name))
        .map((goal) => goal.id);
      setSelectedGoals(selectedGoalsIds);
    }
    setGoalsModalVisible(true);
  };

  const saveHobbiesSelection = () => {
    if (selectedHobbies.length > 0 && editedProfile) {
      const selectedHobbyNames = selectedHobbies
        .map((id) => availableHobbies.find((h) => h.id === id)?.name || "")
        .filter((name) => name !== "")
        .join(", ");

      setEditedProfile((prev) =>
        prev ? { ...prev, hobbies: selectedHobbyNames } : null
      );
      setHobbiesModalVisible(false);
    }
  };

  const saveGoalsSelection = () => {
    if (selectedGoals.length > 0 && editedProfile) {
      const selectedGoalNames = selectedGoals
        .map((id) => availableGoals.find((g) => g.id === id)?.name || "")
        .filter((name) => name !== "")
        .join(", ");

      setEditedProfile((prev) =>
        prev ? { ...prev, goals: selectedGoalNames } : null
      );
      setGoalsModalVisible(false);
    }
  };

  const toggleHobby = (id: string) => {
    setSelectedHobbies((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      } else if (prev.length < 3) {
        return [...prev, id];
      }
      return prev;
    });
  };

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      } else if (prev.length < 3) {
        return [...prev, id];
      }
      return prev;
    });
  };

  const handleSelectAge = (ageGroup: string) => {
    setEditedProfile((prev) => (prev ? { ...prev, age: ageGroup } : null));
    setAgeModalVisible(false);
  };

  const handleSelectTeacher = (teacher: VirtualTeacher) => {
    if (editedProfile) {
      setEditedProfile((prev) => (prev ? { ...prev, teacher: teacher } : null));
      setTeacherModalVisible(false);
    }
  };

  if (loading) {
    return (
      <View className="items-center justify-center flex-1 bg-gradient-to-b from-blue-50 to-white">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-xl text-gray-600 font-JakartaMedium">
          Loading your profile...
        </Text>
      </View>
    );
  }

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
      <View className="flex-1 px-5 py-4">
        <Animated.View
          className="items-center mb-6"
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        >
          <View
            className="items-center justify-center mb-4 rounded-full shadow-md w-28 h-28"
            style={{ backgroundColor: "rgba(219, 234, 254, 0.9)" }}
          >
            <View className="items-center justify-center w-24 h-24 bg-white rounded-full">
              <Ionicons name="person" size={44} color="#3B82F6" />
            </View>
          </View>
          <View className="flex-row items-center justify-between w-full">
            <Text className="text-3xl text-gray-800 font-JakartaBold">
              {account.profile?.fullName}
            </Text>
            {!isEditing && (
              <TouchableOpacity
                onPress={handleEdit}
                className="p-2 bg-blue-100 rounded-full"
              >
                <Ionicons name="pencil" size={22} color="#3B82F6" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: tabBarHeight + 80 }}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 3,
            }}
            className="p-5 mb-5 bg-white rounded-2xl"
          >
            <View className="flex-row items-center mb-4">
              <Ionicons
                name="person-circle-outline"
                size={24}
                color="#3B82F6"
              />
              <Text className="ml-2 text-xl font-bold text-gray-800">
                Basic Information
              </Text>
            </View>
            <View className="space-y-5">
              {isEditing ? (
                <>
                  <View className="mb-4">
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Full Name
                    </Text>
                    <TextInput
                      className="p-3 text-base font-medium text-gray-700 border border-gray-200 rounded-lg bg-gray-50"
                      value={editedProfile?.fullName}
                      onChangeText={(text) =>
                        setEditedProfile((prev) =>
                          prev ? { ...prev, fullName: text } : null
                        )
                      }
                      placeholder="Enter your full name"
                    />
                  </View>
                  <View className="mb-4">
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Age Range
                    </Text>
                    <TouchableOpacity
                      onPress={() => setAgeModalVisible(true)}
                      className="flex-row items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50"
                    >
                      <Text className="text-base font-medium text-gray-700">
                        {editedProfile?.age || "Select your age range"}
                      </Text>
                      <View className="p-1 bg-blue-100 rounded-full">
                        <Ionicons
                          name="chevron-down"
                          size={18}
                          color="#3B82F6"
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                  <View className="mb-4">
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Gender
                    </Text>
                    <View className="flex-row justify-center gap-x-4">
                      <TouchableOpacity
                        className={`py-3 px-6 rounded-xl border-2 flex-1 ${
                          editedProfile?.isMale
                            ? "bg-blue-50 border-blue-300"
                            : "bg-gray-50 border-gray-200"
                        }`}
                        onPress={() =>
                          setEditedProfile((prev) =>
                            prev ? { ...prev, isMale: true } : null
                          )
                        }
                      >
                        <View className="flex-row items-center justify-center">
                          <Ionicons
                            name="male"
                            size={22}
                            color={
                              editedProfile?.isMale ? "#3B82F6" : "#9CA3AF"
                            }
                          />
                          <Text
                            className={`ml-2 text-base font-JakartaSemiBold ${
                              editedProfile?.isMale
                                ? "text-blue-600"
                                : "text-gray-500"
                            }`}
                          >
                            Male
                          </Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className={`py-3 px-6 rounded-xl border-2 flex-1 ${
                          !editedProfile?.isMale
                            ? "bg-pink-50 border-pink-300"
                            : "bg-gray-50 border-gray-200"
                        }`}
                        onPress={() =>
                          setEditedProfile((prev) =>
                            prev ? { ...prev, isMale: false } : null
                          )
                        }
                      >
                        <View className="flex-row items-center justify-center">
                          <Ionicons
                            name="female"
                            size={22}
                            color={
                              !editedProfile?.isMale ? "#EC4899" : "#9CA3AF"
                            }
                          />
                          <Text
                            className={`ml-2 text-base font-JakartaSemiBold ${
                              !editedProfile?.isMale
                                ? "text-pink-600"
                                : "text-gray-500"
                            }`}
                          >
                            Female
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
                    <Text className="text-base text-gray-500 font-JakartaMedium">
                      Username
                    </Text>
                    <View className="flex-row items-center">
                      <MaterialCommunityIcons
                        name="account"
                        size={18}
                        color="#6B7280"
                      />
                      <Text className="ml-1 text-base font-medium text-gray-700">
                        {account.username}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
                    <Text className="text-base text-gray-500 font-JakartaMedium">
                      Full Name
                    </Text>
                    <Text className="text-base font-medium text-gray-700">
                      {account.profile?.fullName}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
                    <Text className="text-base text-gray-500 font-JakartaMedium">
                      Age Range
                    </Text>
                    <Text className="text-base font-medium text-gray-700">
                      {account.profile?.age}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
                    <Text className="text-base text-gray-500 font-JakartaMedium">
                      Gender
                    </Text>
                    <View className="flex-row items-center">
                      <Ionicons
                        name={account.profile?.isMale ? "male" : "female"}
                        size={18}
                        color={account.profile?.isMale ? "#3B82F6" : "#EC4899"}
                      />
                      <Text className="ml-1 text-base font-medium text-gray-700">
                        {account.profile?.isMale ? "Male" : "Female"}
                      </Text>
                    </View>
                  </View>
                </>
              )}
              <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
                <Text className="text-base text-gray-500 font-JakartaMedium">
                  Email
                </Text>
                <View className="flex-row items-center">
                  <Ionicons name="mail-outline" size={18} color="#6B7280" />
                  <Text className="ml-1 text-base font-medium text-gray-700">
                    {account.email}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between py-2">
                <Text className="text-base text-gray-500 font-JakartaMedium">
                  English Level
                </Text>
                <View className="px-3 py-1 bg-blue-100 rounded-full">
                  <Text className="text-sm font-medium text-blue-700">
                    {account.profile?.level}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 3,
            }}
            className="p-5 mb-5 bg-white rounded-2xl"
          >
            <View className="flex-row items-center mb-4">
              <Ionicons name="book-outline" size={24} color="#3B82F6" />
              <Text className="ml-2 text-xl font-bold text-gray-800">
                Learning Profile
              </Text>
            </View>
            <View className="space-y-5">
              {isEditing ? (
                <>
                  <View className="mb-4">
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Goals
                    </Text>
                    <TouchableOpacity
                      onPress={openGoalsModal}
                      className="flex-row items-center p-3 border border-gray-200 rounded-lg bg-gray-50"
                    >
                      <View className="flex-1 pr-2">
                        <Text
                          className="text-base font-medium text-gray-700"
                          numberOfLines={2}
                        >
                          {editedProfile?.goals || "Select learning goals"}
                        </Text>
                      </View>
                      <View className="p-1 bg-blue-100 rounded-full">
                        <Ionicons
                          name="chevron-down"
                          size={18}
                          color="#3B82F6"
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                  <View>
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Hobbies
                    </Text>
                    <TouchableOpacity
                      onPress={openHobbiesModal}
                      className="flex-row items-center p-3 border border-gray-200 rounded-lg bg-gray-50"
                    >
                      <View className="flex-1 pr-2">
                        <Text
                          className="text-base font-medium text-gray-700"
                          numberOfLines={2}
                        >
                          {editedProfile?.hobbies || "Select hobbies (max 3)"}
                        </Text>
                      </View>
                      <View className="p-1 bg-blue-100 rounded-full">
                        <Ionicons
                          name="chevron-down"
                          size={18}
                          color="#3B82F6"
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <View className="mb-4">
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Goals
                    </Text>
                    <View className="flex-row flex-wrap">
                      {account.profile?.goals?.split(", ").map((goal, index) => (
                        <View
                          key={index}
                          className="px-3 py-2 m-1 border border-blue-100 rounded-lg bg-blue-50"
                        >
                          <Text className="text-base font-medium text-blue-700">
                            {goal}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <View>
                    <Text className="mb-2 text-base text-gray-500 font-JakartaMedium">
                      Hobbies
                    </Text>
                    <View className="flex-row flex-wrap">
                      {account.profile?.hobbies
                        ?.split(", ")
                        .map((hobby, index) => (
                          <View
                            key={index}
                            className="px-3 py-2 m-1 border border-green-100 rounded-lg bg-green-50"
                          >
                            <Text className="text-base font-medium text-green-700">
                              {hobby}
                            </Text>
                          </View>
                        ))}
                    </View>
                  </View>
                </>
              )}
            </View>
          </Animated.View>

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 3,
            }}
            className="p-5 bg-white rounded-2xl"
          >
            <View className="flex-row items-center mb-4">
              <Ionicons name="school-outline" size={24} color="#3B82F6" />
              <Text className="ml-2 text-xl font-bold text-gray-800">
                Virtual Teacher
              </Text>
              {isEditing && (
                <TouchableOpacity
                  onPress={() => setTeacherModalVisible(true)}
                  className="p-2 ml-auto bg-blue-100 rounded-full"
                >
                  <Ionicons
                    name="swap-horizontal-outline"
                    size={18}
                    color="#3B82F6"
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Virtual Teacher Card with gender-based styling */}
            <View
              className={`p-4 border rounded-xl ${
                isEditing && editedProfile
                  ? editedProfile.teacher?.isMale
                    ? "border-blue-200 bg-blue-50"
                    : "border-pink-200 bg-pink-50"
                  : account.profile?.virtualTeacher?.isMale
                  ? "border-blue-200 bg-blue-50"
                  : "border-pink-200 bg-pink-50"
              }`}
            >
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <View
                    className={`items-center justify-center w-12 h-12 mr-3 rounded-full border-2 ${
                      isEditing && editedProfile
                        ? editedProfile.teacher?.isMale
                          ? "bg-blue-100 border-blue-300"
                          : "bg-pink-100 border-pink-300"
                        : account.profile?.virtualTeacher?.isMale
                        ? "bg-blue-100 border-blue-300"
                        : "bg-pink-100 border-pink-300"
                    }`}
                  >
                    <Ionicons 
                      name={
                        isEditing && editedProfile
                          ? editedProfile.teacher?.isMale
                            ? "male"
                            : "female"
                          : account.profile?.virtualTeacher?.isMale
                          ? "male"
                          : "female"
                      }
                      size={24}
                      color={
                        isEditing && editedProfile
                          ? editedProfile.teacher?.isMale
                            ? "#3B82F6"
                            : "#EC4899"
                          : account.profile?.virtualTeacher?.isMale
                          ? "#3B82F6"
                          : "#EC4899"
                      }
                    />
                  </View>
                  <View>
                    <Text className="text-lg font-bold text-gray-800">
                      {isEditing && editedProfile
                        ? editedProfile.teacher?.name
                        : account.profile?.virtualTeacher?.name}
                    </Text>
                    <View
                      className={`px-2 py-1 rounded-full w-fit ${
                        isEditing && editedProfile
                          ? editedProfile.teacher?.isMale
                            ? "bg-blue-100"
                            : "bg-pink-100"
                          : account.profile?.virtualTeacher?.isMale
                          ? "bg-blue-100"
                          : "bg-pink-100"
                      }`}
                    >
                      <Text
                        className={`text-xs font-medium ${
                          isEditing && editedProfile
                            ? editedProfile.teacher?.isMale
                              ? "text-blue-600"
                              : "text-pink-600"
                            : account.profile?.virtualTeacher?.isMale
                            ? "text-blue-600"
                            : "text-pink-600"
                        }`}
                      >
                        {isEditing && editedProfile
                          ? editedProfile.teacher?.code
                          : account.profile?.virtualTeacher?.code}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              <View>
                <Text className="text-base text-gray-700 font-JakartaRegular">
                  {isEditing && editedProfile
                    ? editedProfile.teacher?.description
                    : account.profile?.virtualTeacher?.description}
                </Text>
              </View>
            </View>
          </Animated.View>

          {isEditing && (
            <Animated.View
              style={{ opacity: fadeAnim }}
              className="flex-row justify-between mt-6 mb-4"
            >
              <TouchableOpacity
                onPress={handleCancel}
                className="w-[48%] rounded-xl bg-gray-100 px-8 py-3.5 border border-gray-200"
                disabled={savingChanges}
              >
                <Text className="text-center text-gray-700 font-JakartaSemiBold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                className="w-[48%] rounded-xl bg-blue-500 px-8 py-3.5 flex-row justify-center items-center"
                disabled={savingChanges}
              >
                {savingChanges ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-center text-white font-JakartaSemiBold">
                    Save Changes
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>

        {!isEditing && (
          <View
            className="absolute left-0 right-0 z-[200] px-5 bg-white pt-4 border-t border-gray-100"
            style={{
              bottom: tabBarHeight,
              paddingBottom: 16,
            }}
          >
            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center justify-center px-6 py-4 bg-red-500 rounded-xl"
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
              <Text className="ml-2 text-base text-white font-JakartaSemiBold">
                Log out
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Age Selection Modal */}
      <Modal
        visible={ageModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAgeModalVisible(false)}
      >
        <BlurView intensity={40} tint="dark" className="flex-1">
          <View className="items-center justify-end flex-1">
            <View className="w-full max-h-[70%] bg-white rounded-t-3xl p-5">
              <View className="items-center mb-2">
                <View className="w-10 h-1 bg-gray-300 rounded-full"></View>
              </View>

              <View className="flex-row items-center justify-between mb-5">
                <Text className="text-2xl font-bold text-gray-800 font-JakartaBold">
                  How young are you?
                </Text>
                <TouchableOpacity
                  onPress={() => setAgeModalVisible(false)}
                  className="p-2 bg-gray-100 rounded-full"
                >
                  <Ionicons name="close" size={22} color="#374151" />
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center mb-4 p-2.5 rounded-xl bg-blue-50">
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#3B82F6"
                />
                <Text className="ml-2 text-blue-700 font-JakartaMedium">
                  This helps us provide relevant content for you
                </Text>
              </View>

              <View className="flex-col w-full gap-4 pt-2">
                {ageGroups.map((ageGroup) => (
                  <TouchableOpacity
                    key={ageGroup.id}
                    className={`${ageGroup.bgColor} px-4 py-3 rounded-xl border-2 ${ageGroup.borderColor} w-full`}
                    onPress={() => handleSelectAge(ageGroup.value)}
                  >
                    <Text
                      className={`${ageGroup.textColor} font-JakartaSemiBold text-lg flex-row items-center`}
                    >
                      {ageGroup.emoji} {ageGroup.value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Hobbies Selection Modal */}
      <Modal
        visible={hobbiesModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setHobbiesModalVisible(false)}
      >
        <BlurView intensity={40} tint="dark" className="flex-1">
          <View className="items-center justify-end flex-1">
            <View className="w-full max-h-[85%] bg-white rounded-t-3xl p-5">
              <View className="items-center mb-2">
                <View className="w-10 h-1 bg-gray-300 rounded-full"></View>
              </View>

              <View className="flex-row items-center justify-between mb-5">
                <Text className="text-2xl font-bold text-gray-800 font-JakartaBold">
                  Select Hobbies
                </Text>
                <TouchableOpacity
                  onPress={() => setHobbiesModalVisible(false)}
                  className="p-2 bg-gray-100 rounded-full"
                >
                  <Ionicons name="close" size={22} color="#374151" />
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center mb-4 p-2.5 rounded-xl bg-blue-50">
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#3B82F6"
                />
                <Text className="ml-2 text-blue-700 font-JakartaMedium">
                  Select up to 3 hobbies that interest you
                </Text>
              </View>

              <ScrollView className="mb-5 max-h-[450px]">
                <View className="flex-row flex-wrap justify-between">
                  {availableHobbies.map((hobby) => {
                    const isSelected = selectedHobbies.includes(hobby.id);
                    const isDisabled =
                      !isSelected && selectedHobbies.length >= 3;

                    return (
                      <TouchableOpacity
                        key={hobby.id}
                        className={`px-4 py-3 m-1 rounded-xl border ${
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 bg-white"
                        } 
                          ${isDisabled ? "opacity-40" : "opacity-100"} 
                          w-[47%] mb-3 items-center`}
                        onPress={() => toggleHobby(hobby.id)}
                        disabled={isDisabled}
                        style={{
                          shadowColor: isSelected ? "#3B82F6" : "#000",
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: isSelected ? 0.2 : 0.05,
                          shadowRadius: 4,
                          elevation: isSelected ? 3 : 1,
                        }}
                      >
                        <Text className="mb-2 text-3xl text-center">
                          {hobby.emoji}
                        </Text>
                        <Text
                          className={`font-JakartaSemiBold text-base text-center ${
                            isSelected ? "text-blue-700" : "text-gray-700"
                          }`}
                          numberOfLines={2}
                        >
                          {hobby.name}
                        </Text>
                        {isSelected && (
                          <View className="absolute p-1 bg-blue-500 rounded-full top-2 right-2">
                            <Ionicons
                              name="checkmark"
                              size={12}
                              color="#FFFFFF"
                            />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <TouchableOpacity
                onPress={saveHobbiesSelection}
                className="py-4 bg-blue-500 rounded-xl"
                style={{
                  shadowColor: "#3B82F6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 5,
                }}
              >
                <Text className="text-base text-center text-white font-JakartaBold">
                  Save Selection ({selectedHobbies.length}/3)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Goals Selection Modal */}
      <Modal
        visible={goalsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setGoalsModalVisible(false)}
      >
        <BlurView intensity={40} tint="dark" className="flex-1">
          <View className="items-center justify-end flex-1">
            <View className="w-full max-h-[85%] bg-white rounded-t-3xl p-5">
              <View className="items-center mb-2">
                <View className="w-10 h-1 bg-gray-300 rounded-full"></View>
              </View>

              <View className="flex-row items-center justify-between mb-5">
                <Text className="text-2xl font-bold text-gray-800 font-JakartaBold">
                  Select Goals
                </Text>
                <TouchableOpacity
                  onPress={() => setGoalsModalVisible(false)}
                  className="p-2 bg-gray-100 rounded-full"
                >
                  <Ionicons name="close" size={22} color="#374151" />
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center mb-4 p-2.5 rounded-xl bg-blue-50">
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#3B82F6"
                />
                <Text className="ml-2 text-blue-700 font-JakartaMedium">
                  Select up to 3 goals for your learning journey
                </Text>
              </View>

              <ScrollView className="mb-5 max-h-[450px]">
                <View className="flex-row flex-wrap justify-between">
                  {availableGoals.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);
                    const isDisabled = !isSelected && selectedGoals.length >= 3;

                    return (
                      <TouchableOpacity
                        key={goal.id}
                        className={`px-4 py-3 m-1 rounded-xl border ${
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 bg-white"
                        } 
                          ${isDisabled ? "opacity-40" : "opacity-100"} 
                          w-[47%] mb-3 items-center`}
                        onPress={() => toggleGoal(goal.id)}
                        disabled={isDisabled}
                        style={{
                          shadowColor: isSelected ? "#3B82F6" : "#000",
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: isSelected ? 0.2 : 0.05,
                          shadowRadius: 4,
                          elevation: isSelected ? 3 : 1,
                        }}
                      >
                        <Text className="mb-2 text-3xl text-center">
                          {goal.emoji}
                        </Text>
                        <Text
                          className={`font-JakartaSemiBold text-base text-center ${
                            isSelected ? "text-blue-700" : "text-gray-700"
                          }`}
                          numberOfLines={2}
                        >
                          {goal.name}
                        </Text>
                        {isSelected && (
                          <View className="absolute p-1 bg-blue-500 rounded-full top-2 right-2">
                            <Ionicons
                              name="checkmark"
                              size={12}
                              color="#FFFFFF"
                            />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <TouchableOpacity
                onPress={saveGoalsSelection}
                className="py-4 bg-blue-500 rounded-xl"
                style={{
                  shadowColor: "#3B82F6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 5,
                }}
              >
                <Text className="text-base text-center text-white font-JakartaBold">
                  Save Selection ({selectedGoals.length}/3)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Virtual Teacher Selection Modal */}
      <Modal
        visible={teacherModalVisible}
        animationType="slide"
        onRequestClose={() => setTeacherModalVisible(false)}
      >
        <VirtualTeacherSelection onSelectTeacher={handleSelectTeacher} />
      </Modal>
    </SafeAreaView>
  );
};

export default Profile;
