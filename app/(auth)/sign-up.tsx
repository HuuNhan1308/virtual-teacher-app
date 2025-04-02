import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SignUpRequestModel } from "@/types";
import { router } from "expo-router";
import { register, login } from "@/services/authServices";
import { Ionicons } from "@expo/vector-icons";
import useAuthStore from "@/store/AuthStore";
import { updateProfile } from "@/services/userServices";
import useLocalUserStore from "@/store/LocalUserStore";

// Get screen dimensions for responsive design
const { width, height } = Dimensions.get("window");

export default function SignUp() {
  // Animation values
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

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  // Form errors state
  const [errors, setErrors] = useState<{
    email?: string;
    username?: string;
    password?: string;
    confirmPassword?: string;
    fullname?: string;
  }>({});

  // Get authenticate function from auth store
  const { authenticate } = useAuthStore();

  // Password visibility state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation function
  const validateForm = () => {
    let isValid = true;
    const newErrors: typeof errors = {};

    // Validate email
    if (!formData.email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
      isValid = false;
    }

    // Validate username
    if (!formData.username) {
      newErrors.username = "Username is required";
      isValid = false;
    } else if (formData.username.length < 4) {
      newErrors.username = "Username must be at least 4 characters";
      isValid = false;
    }

    // Validate password
    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    // Validate password confirmation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Handle form submission
  const handleSignUp = async () => {
    if (validateForm()) {
      setIsLoading(true);
      // Proceed with sign up
      const signUpModel: SignUpRequestModel = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      };
      try {
        const response = await register(signUpModel);
        if (response?.statusCode === 200) {
          // After successful registration, attempt to login
          try {
            const loginResponse = await login({
              username: formData.username,
              password: formData.password,
            });

            if (loginResponse?.statusCode === 200 && loginResponse?.data) {
              // Login successful, you now have the token in loginResponse.data
              console.log('Login successful, token received');
              // Save user data to LocalUserStore
              useLocalUserStore.getState().setAccountData({
                username: formData.username,
                email: formData.email
              });

              // Save token to storage using authenticate
              await authenticate(loginResponse.data);

              // Update user information from LocalUserStore to server
              try {
                // Lấy userData từ LocalUserStore
                const account = useLocalUserStore.getState().getAccount();

                console.log("account", account);

                // Gọi API cập nhật thông tin người dùng
                if (account.profile) {
                  const profileResponse = await updateProfile(account.profile);

                  // Kiểm tra kết quả từ API
                  if (profileResponse.statusCode === 200) {
                    console.log(
                      "Profile updated successfully after signup:",
                      profileResponse.message
                    );
                  } else {
                    console.warn(
                      "Profile update API returned non-200 status:",
                      profileResponse
                    );
                  }
                }

              } catch (profileError) {
                console.error(
                  "Error updating profile after signup:",
                  profileError
                );
                // Don't show error to user since sign up and login were successful
              }

              Alert.alert("Success", "Sign up and login successful");

              // Navigate to home instead of sign-in since we're already logged in
              router.replace("/");
            } else {
              console.log("Auto-login failed after registration");
              Alert.alert(
                "Note",
                "Sign up successful, but auto-login failed. Please login manually."
              );
              router.replace("/(auth)/sign-in");
            }
          } catch (loginError) {
            console.error("Auto-login error:", loginError);
            Alert.alert("Success", "Sign up successful, please login manually");
            router.replace("/(auth)/sign-in");
          }
        }
      } catch (error) {
        Alert.alert("Error", "Sign up failed");
      } finally {
        setIsLoading(false);
      }
    } else {
      Alert.alert("Error", "Please fill in the form correctly");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gradient-to-b from-blue-50 to-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 py-8">
            {/* Header */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                marginBottom: 30,
              }}
            >
              <View className="items-center self-center justify-center w-20 h-20 mb-4 bg-white border-4 border-blue-100 rounded-full shadow-sm">
                <Ionicons name="person-add" size={36} color="#3B82F6" />
              </View>
              <Text className="mb-2 text-3xl text-center text-gray-800 font-JakartaBold">
                Create Account
              </Text>
              <Text className="text-base text-center text-gray-600 font-JakartaRegular">
                Please fill in the form to continue
              </Text>
            </Animated.View>

            {/* Form */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
              className="p-5 mb-6 bg-white border border-gray-100 shadow-sm rounded-2xl"
            >
              <View className="space-y-5">
                {/* Email */}
                <View className="mb-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Email
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${errors.email
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-gray-50"
                      }`}
                  >
                    <Ionicons
                      name="mail-outline"
                      size={20}
                      color={errors.email ? "#EF4444" : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 px-2 py-3 text-base text-gray-700 font-JakartaRegular"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChangeText={(text) =>
                        setFormData({ ...formData, email: text })
                      }
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  {errors.email ? (
                    <Text className="pl-1 mt-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.email}
                    </Text>
                  ) : null}
                </View>

                {/* Username */}
                <View className="mb-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Username
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${errors.username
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
                      placeholder="Choose a username"
                      value={formData.username}
                      onChangeText={(text) =>
                        setFormData({ ...formData, username: text })
                      }
                      autoCapitalize="none"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  {errors.username ? (
                    <Text className="pl-1 mt-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.username}
                    </Text>
                  ) : null}
                </View>

                {/* Password */}
                <View className="mb-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Password
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${errors.password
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
                      placeholder="Create a password"
                      value={formData.password}
                      onChangeText={(text) =>
                        setFormData({ ...formData, password: text })
                      }
                      secureTextEntry={!showPassword}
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
                    <Text className="pl-1 mt-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.password}
                    </Text>
                  ) : null}
                </View>

                {/* Confirm Password */}
                <View className="mb-2">
                  <Text className="mb-2 text-base text-gray-700 font-JakartaSemiBold">
                    Confirm Password
                  </Text>
                  <View
                    className={`flex-row items-center border-2 rounded-xl px-3 
                    ${errors.confirmPassword
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-gray-50"
                      }`}
                  >
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={errors.confirmPassword ? "#EF4444" : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 px-2 py-3 text-base text-gray-700 font-JakartaRegular"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChangeText={(text) =>
                        setFormData({ ...formData, confirmPassword: text })
                      }
                      secureTextEntry={!showConfirmPassword}
                      placeholderTextColor="#9CA3AF"
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="p-2"
                    >
                      <Ionicons
                        name={
                          showConfirmPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={20}
                        color="#6B7280"
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.confirmPassword ? (
                    <Text className="pl-1 mt-1 text-xs text-red-500 font-JakartaMedium">
                      {errors.confirmPassword}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Animated.View>

            {/* Sign Up Button */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              <TouchableOpacity
                onPress={handleSignUp}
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
                    <ActivityIndicator
                      size="small"
                      color="white"
                      className="mr-2"
                    />
                  ) : null}
                  <Text className="text-base font-bold text-center text-white font-JakartaBold">
                    {isLoading ? "Creating Account..." : "Sign Up"}
                  </Text>
                </View>
              </TouchableOpacity>

              <View className="flex-row items-center justify-center mt-6">
                <Text className="text-base text-gray-600 font-JakartaRegular">
                  Already have an account?
                </Text>
                <TouchableOpacity
                  onPress={() => router.replace("/(auth)/sign-in")}
                >
                  <Text className="ml-1 text-base text-blue-600 font-JakartaBold">
                    Sign in
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="p-4 mt-8 bg-blue-50 rounded-xl">
                <View className="flex-row mb-2">
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#3B82F6"
                    className="mr-2"
                  />
                  <Text className="text-blue-700 font-JakartaSemiBold">
                    Create your account
                  </Text>
                </View>
                <Text className="text-sm text-blue-600 font-JakartaRegular">
                  Your information will be used to personalize your learning
                  experience. After signing up, you'll be able to complete your
                  profile.
                </Text>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
