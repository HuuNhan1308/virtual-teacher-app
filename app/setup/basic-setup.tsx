import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  BackHandler,
} from "react-native";
import React, { useRef, useState, useCallback } from "react";
import Swiper from "react-native-swiper";
import { router, useFocusEffect } from "expo-router";
import {
  GenderSelection,
  AgeGroupSelection,
  NameInput
} from "@/components";
import useLocalUserStore from "@/store/LocalUserStore";

const BasicSetup = () => {
  const swiperRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { setProfileData } = useLocalUserStore();

  const handleBackPress = () => {
    if (activeIndex > 0) {
      swiperRef.current?.scrollBy(-1);
    } else {
      // Go back to previous screen when on first slide
      router.back();
    }
  };

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (activeIndex > 0) {
          swiperRef.current?.scrollBy(-1);
          return true; // Prevent default behavior
        }
        return false; // Let default behavior happen
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [activeIndex])
  );

  return (
    <SafeAreaView className="flex h-full items-center justify-between bg-white">
      <TouchableOpacity
        onPress={handleBackPress}
        className="absolute left-5 top-5 z-50 w-12 h-12 bg-white rounded-full items-center justify-center shadow-sm border-2 border-gray-100"
        style={{
          borderRadius: 9999,
          elevation: 3,
        }}
        activeOpacity={0.7}
      >
        <Image
          source={require("@/assets/icons/back-arrow.png")}
          className="w-6 h-6 opacity-60"
        />
      </TouchableOpacity>

      <Swiper
        ref={swiperRef}
        loop={false}
        scrollEnabled={false}
        dot={
          <View className="w-[32px] h-[4px] mx-1 bg-[#E2E8F0] rounded-full" />
        }
        activeDot={
          <View className="w-[32px] h-[4px] mx-1 bg-[#0286FF] rounded-full" />
        }
        onIndexChanged={(index) => setActiveIndex(index)}
      >
        <GenderSelection
          onSelectGender={(isMale: boolean) => {
            setProfileData({ isMale: isMale });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <AgeGroupSelection
          onSelectAgeGroup={(ageGroup: string) => {
            setProfileData({ age: ageGroup });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <NameInput
          onNameSubmit={(fullname: string) => {
            setProfileData({ fullName: fullname });
            router.push("/setup/persona-setup");
          }}
        />
      </Swiper>
    </SafeAreaView>
  );
};

export default BasicSetup;

const styles = StyleSheet.create({});
