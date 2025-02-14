import { Canvas } from "@react-three/fiber/native";
import React, { Suspense, useContext, useEffect, useState } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment, OrbitControls } from "@react-three/drei/native";
import { Ionicons } from "@expo/vector-icons";
import "../global.css";
import { Slot, SplashScreen, Stack, useRouter } from "expo-router";
import { AuthContext } from "./store/AuthContext";
import { UserContext } from "./store/UserContext";
import AuthContextProvider from "./store/AuthContext";
import UserContextProvider from "./store/UserContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as TokenUtil from "./utils/TokenUtil";


function RootLayout() {
  const authContext = useContext(AuthContext)
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchToken = async () => {
      try {
        let storeToken = await AsyncStorage.getItem("token");

        if (storeToken) {
          if (TokenUtil.checkExpiredToken(storeToken)) {
            console.log("Token expired");
            authContext.logout();
          }
          console.log(storeToken);
          await authContext.authenticate(storeToken);
        }
      } catch (error) {
        console.error("Couldn't fetch token: ", error);
      } finally {
        setIsLoading(false);
        SplashScreen.hideAsync();
      }
    };

    fetchToken();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (authContext.isAuthenticated) {
        router.replace("/Home");
      } else {
        router.replace("/Login");
      }
    }
  }, [isLoading, authContext.isAuthenticated, router]);

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="grey" />
      </View>
    );
  }



  return <Slot />;
}

export default function App() {
  return (

    <AuthContextProvider>
      <UserContextProvider>
        <RootLayout />
      </UserContextProvider>
    </AuthContextProvider>
  );
}
