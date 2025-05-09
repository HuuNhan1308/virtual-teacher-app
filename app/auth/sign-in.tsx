import React, { useContext, useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { login } from "@/services/authServices";
import { Account, LoginRequestModel } from "@/types";
import { router } from "expo-router";
import useAuthStore from "@/store/AuthStore";
import { getMyAccount } from "@/services/userServices";
import useLocalUserStore from "@/store/LocalUserStore";

export default function SignIn() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { authenticate, token, isAuthenticated } = useAuthStore();

  const { setAccountData, saveToStorage } = useLocalUserStore();

  // Add animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Start animations when component mounts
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

  // Helper method to update account in LocalUserStore
  const updateLocalUserStore = (accountData: Account) => {
    if (!accountData) return;
    
    // Update account data in the LocalUserStore
    setAccountData(accountData);
    
    // Save updated data to storage
    useLocalUserStore.getState().saveToStorage();
    
    console.log("LocalUserStore updated with latest account data");
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      username: "",
      password: "",
    };

    if (!formData.username) {
      newErrors.username = "Username is required";
      isValid = false;
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (validateForm()) {
      try {
        setIsLoading(true);
        const loginModel: LoginRequestModel = {
          username: formData.username,
          password: formData.password,
        };
        const response = await login(loginModel);
        if (response?.statusCode === 200) {
          await authenticate(response?.data);
          const accountData = await getMyAccount();

          if (accountData?.data) {
            setAccountData(accountData.data);
            saveToStorage();
          }

          router.replace("/");
        }
      } catch (error) {
        Alert.alert("Error", "Invalid username or password");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="justify-center flex-1 px-6 py-8">
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                marginBottom: 40,
              }}
            >
              <View className="items-center self-center justify-center w-20 h-20 mb-4 bg-white border-4 border-blue-100 rounded-full shadow-sm">
                <Ionicons name="person" size={40} color="#3B82F6" />
              </View>
              <Text className="mb-2 text-3xl text-center text-gray-800 font-JakartaBold">
                Welcome Back
              </Text>
              <Text className="text-base text-center text-gray-600 font-JakartaRegular">
                Sign in to continue your learning journey
              </Text>
            </Animated.View>

            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
              className="p-4 mb-6 bg-white border border-gray-100 shadow-sm rounded-2xl"
            >
              <View className="space-y-5">
                <View className="mb-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Username
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${
                      errors.username
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={errors.username ? "#EF4444" : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 px-2 py-3 text-base text-gray-700 font-JakartaRegular"
                      placeholder="Enter your username"
                      value={formData.username}
                      onChangeText={(text) =>
                        setFormData({ ...formData, username: text })
                      }
                      autoCapitalize="none"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  {errors.username ? (
                    <Text className="pl-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.username}
                    </Text>
                  ) : null}
                </View>

                <View className="space-y-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Password
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${
                      errors.password
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={errors.password ? "#EF4444" : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 px-2 py-3 text-base text-gray-700 font-JakartaRegular"
                      placeholder="Enter your password"
                      secureTextEntry={!showPassword}
                      value={formData.password}
                      onChangeText={(text) =>
                        setFormData({ ...formData, password: text })
                      }
                      placeholderTextColor="#9CA3AF"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      className="p-2"
                    >
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#6B7280"
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password ? (
                    <Text className="pl-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.password}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
              className="mb-6"
            >
              <TouchableOpacity
                onPress={handleLogin}
                disabled={isLoading}
                className="py-4 bg-blue-500 shadow-sm rounded-xl"
                style={{
                  shadowColor: "#3B82F6",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.2,
                  shadowRadius: 6,
                  elevation: 4,
                }}
              >
                <View className="flex-row items-center justify-center">
                  {isLoading ? (
                    <View className="w-5 h-5 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin" />
                  ) : null}
                  <Text className="text-base font-bold text-center text-white font-JakartaBold">
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Text>
                </View>
              </TouchableOpacity>

              <View className="flex-row items-center justify-center p-4 mt-6">
                <Text className="text-base text-gray-600 font-JakartaRegular">
                  Don't have an account?
                </Text>
                <TouchableOpacity
                  onPress={() => router.replace("/setup/basic-setup")}
                >
                  <Text className="ml-1 text-base text-blue-600 font-JakartaBold">
                    Get Started
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
