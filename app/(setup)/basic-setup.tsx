import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import React, { useRef, useState } from "react";
import Swiper from "react-native-swiper";
import { router } from "expo-router";
import GenderSelection from "@/components/GenderSelection";
import AgeGroupSelection from "@/components/AgeGroupSelection";
import NameInput from "@/components/NameInput";
import InterestSelection from "@/components/InterestSelection";
import useLocalUserStore from "@/store/LocalUserStore";
import VirtualTeacherSelection from "@/components/VirtualTeacherSelection";
import { Teacher } from "@/types";

const BasicSetup = () => {
  const swiperRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { setUserData, hobbies, goals, isMale, age, level, fullname } =
    useLocalUserStore();
  return (
    <SafeAreaView className="flex h-full items-center justify-between bg-white">
      {activeIndex > 0 && (
        <TouchableOpacity
          onPress={() => swiperRef.current?.scrollBy(-1)}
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
      )}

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
            setUserData({ isMale: isMale });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <AgeGroupSelection
          onSelectAgeGroup={(ageGroup: string) => {
            setUserData({ age: ageGroup });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <NameInput
          onNameSubmit={(fullname: string) => {
            setUserData({ fullname: fullname });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <InterestSelection
          onComplete={(hobbies: string) => {
            setUserData({ hobbies: hobbies });
            swiperRef.current?.scrollBy(1);
          }}
        />
        <VirtualTeacherSelection
          onSelectTeacher={(teacher: Teacher) => {
            router.push("/(chat)");
          }}
        />
      </Swiper>
    </SafeAreaView>
  );
};

export default BasicSetup;

const styles = StyleSheet.create({});
