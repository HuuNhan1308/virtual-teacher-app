import { Canvas } from "@react-three/fiber/native";
import React, { Suspense } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, LogBox } from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment } from "@react-three/drei/native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";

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
    isProcessing,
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
            <View 
              key={message.id} 
              className={`mb-4 flex-row ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <View 
                className={`p-3 rounded-2xl max-w-[80%] ${
                  message.isUser 
                    ? 'bg-blue-500 rounded-tr-none' 
                    : 'bg-gray-200 rounded-tl-none'
                }`}
              >
                <Text 
                  className={`${
                    message.isUser ? 'text-white' : 'text-gray-800'
                  }`}
                >
                  {message.text}
                </Text>
                
                {/* Hiển thị nút play/stop và trạng thái phát cho tin nhắn của assistant */}
                {!message.isUser && (
                  <View className="mt-2 flex-row items-center">
                    <TouchableOpacity 
                      onPress={() => 
                        currentPlayingId === message.id 
                          ? stopPlayback() 
                          : playMessageAudio(message)
                      }
                    >
                      <View className={`flex-row items-center px-2 py-1 rounded-full ${
                        currentPlayingId === message.id ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Ionicons 
                          name={currentPlayingId === message.id ? "stop-circle" : "volume-medium"} 
                          size={16} 
                          color={currentPlayingId === message.id ? "#f43f5e" : "#555"} 
                        />
                        <Text className={`text-xs ml-1 ${
                          currentPlayingId === message.id ? 'text-red-500' : 'text-gray-500'
                        }`}>
                          {currentPlayingId === message.id ? "Dừng" : "Nghe"}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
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
                disabled={isLoading || isProcessing}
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
              {isProcessing && (
                <Text className="text-xs text-gray-500 mt-1">
                  Đang xử lý...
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
