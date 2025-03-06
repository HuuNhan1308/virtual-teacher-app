import { Canvas } from "@react-three/fiber/native";
import React, { Suspense } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, LogBox } from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment } from "@react-three/drei/native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";
import Message from "@/components/Message";

export default function Chat() {
  // Sử dụng các custom hooks
  const { 
    messages, 
    inputMessage, 
    setInputMessage, 
    isLoading, 
    showTextInput, 
    setShowTextInput,
    scrollViewRef,
    sendMessage 
  } = useChat();
  
  const {
    isRecording,
    startRecording,
    stopRecording
  } = useSpeechToText();
  const {
    currentPlayingId,
    playMessageAudio,
    stopPlayback
  } = useTextToSpeech();

  // Xử lý khi người dùng nhấn gửi tin nhắn
  const handleSend = async () => {
    if (!inputMessage.trim()) return;
    
    const text = inputMessage;
    setInputMessage("");
    await sendMessage(text, playMessageAudio);
  };

  // Xử lý khi người dùng dừng ghi âm
  const handleStopRecording = async () => {
    try {
      if (!isRecording) return;
      
      const text = await stopRecording();
      
      if (text) {
        await sendMessage(text, playMessageAudio);
      }
    } catch (error) {
      console.error('Error processing voice:', error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f5]">
      {/* Container chứa model 3D */}
      <View className="flex-[0.25] bg-white m-4 rounded-[20px] overflow-hidden shadow-lg relative">
        <Canvas 
          camera={{ 
            position: [0, 0, 1.8],
            fov: 15
          }} 
          onCreated={(state) => {
            state.gl.localClippingEnabled = true;
            
            const _gl = state.gl.getContext();
            const pixelStorei = _gl.pixelStorei.bind(_gl);
            _gl.pixelStorei = function (...args) {
              const [parameter] = args;
              switch (parameter) {
                case _gl.UNPACK_FLIP_Y_WEBGL:
                  return pixelStorei(...args);
              }
            };
          }}
        >
          <color attach="background" args={["#f5f5f5"]} />
          
          <Suspense fallback={null}>
            <Environment
              preset="sunset"
              background
              blur={0.8}
            />
            <ambientLight intensity={1.2} />
          
            <GirlFriend position={[0, -1.6, 0]}/>
          </Suspense>
        </Canvas>
      </View>

      {/* Chat Container */}
      <View className="flex-[0.75] bg-white m-4 rounded-[20px] shadow-lg">
        {/* Messages Area */}
        <ScrollView 
          ref={scrollViewRef}
          className="flex-1 p-4"
          contentContainerStyle={{ 
            flexGrow: 1,
            paddingBottom: isRecording ? 60 : 20 
          }}
        >
          {messages.map((message) => (
            <Message
              key={message.id}
              message={message}
              onPlay={!message.isUser ? playMessageAudio : undefined}
              onStop={!message.isUser ? stopPlayback : undefined}
              isPlaying={currentPlayingId === message.id}
            />
          ))}
          
          <View style={{ height: isRecording ? 40 : 20 }} />
        </ScrollView>

        {/* Input Area */}
        <View className="flex-row items-center p-4 border-t border-gray-200">
          <TouchableOpacity 
            onPress={() => setShowTextInput(true)}
            className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
          >
            <Ionicons name="keypad-outline" size={20} color="white" />
          </TouchableOpacity>

          {showTextInput ? (
            <View className="flex-1 flex-row items-center mx-2">
              <TextInput
                className="flex-1 bg-gray-100 rounded-full px-4 py-2 mr-2"
                placeholder="Nhập tin nhắn..."
                value={inputMessage}
                onChangeText={setInputMessage}
                multiline
                editable={!isLoading}
              />
              <TouchableOpacity 
                onPress={() => setShowTextInput(false)}
                className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
              >
                <Ionicons name="mic-outline" size={20} color="white" />
              </TouchableOpacity>
            </View>
          ) : (
            <View className="flex-1 items-center">
              <TouchableOpacity 
                onPressIn={startRecording}
                onPressOut={handleStopRecording}
                className={`w-12 h-12 ${isRecording ? 'bg-red-500' : 'bg-blue-500'} rounded-full items-center justify-center`}
                disabled={isLoading}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={isRecording ? "mic" : "mic-outline"}
                  size={24} 
                  color="white" 
                />
              </TouchableOpacity>
              {isRecording && (
                <Text className="text-xs text-gray-500 mt-1">
                  Đang ghi âm...
                </Text>
              )}
            </View>
          )}

          <TouchableOpacity 
            onPress={handleSend}
            disabled={!inputMessage.trim() || isLoading}
            className={`w-10 h-10 rounded-full items-center justify-center ${
              !inputMessage.trim() || isLoading ? 'bg-gray-300' : 'bg-blue-500'
            }`}
          >
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
