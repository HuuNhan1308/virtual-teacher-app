import React from 'react'
import { Stack } from 'expo-router'

const ChatLayout = () => {
  return (
    <Stack>
        <Stack.Screen 
            name="index"
            options={{
                headerShown: true,
                title: "Chat",
            }}
        />
    </Stack>
  )
}

export default ChatLayout