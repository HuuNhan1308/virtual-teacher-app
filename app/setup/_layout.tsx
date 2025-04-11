import React from 'react'
import { Stack } from 'expo-router'

const BasicSetupLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="basic-setup" options={{ headerShown: false }} />
      <Stack.Screen name="persona-setup" options={{ headerShown: false }} />
    </Stack>
  )
}

export default BasicSetupLayout