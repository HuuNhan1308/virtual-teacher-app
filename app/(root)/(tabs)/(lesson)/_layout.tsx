import { View, Text } from "react-native"
import React from "react"
import { Stack } from "expo-router"

const Lesson = () => {
  return (
    <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="lesson-detail" options={{ headerShown: false }} />
    </Stack>
  )
}

export default Lesson
