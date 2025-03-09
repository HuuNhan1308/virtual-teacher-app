import { Canvas } from "@react-three/fiber/native";
import React, { Suspense } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, LogBox } from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment } from "@react-three/drei/native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";
import useEnglishEvaluation from "@/hooks/useEnglishEvaluation";
import useLocalUserStore from "@/store/LocalUserStore";
import Message from "@/components/Message";
import { useRouter } from 'expo-router';
import { EvaluationMessage } from '@/types';

export default function Chat() {
  const router = useRouter();
  
  // Sử dụng các custom hooks
  const { 
    messages, 
    inputMessage, 
    setInputMessage, 
    isLoading, 
    showTextInput, 
    setShowTextInput,
    scrollViewRef,
    sendMessage,
    isLessonCompleted
  } = useChat();

  const {
    englishLevel,
    isEvaluating,
    evaluateEnglishProficiency
  } = useEnglishEvaluation();
  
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
    if (!inputMessage.trim() || isLessonCompleted) return;
    
    const text = inputMessage;
    setInputMessage("");
    await sendMessage(text, playMessageAudio);
  };

  // Xử lý khi người dùng dừng ghi âm
  const handleStopRecording = async () => {
    try {
      if (!isRecording || isLessonCompleted) return;
      
      const text = await stopRecording();
      
      if (text) {
        await sendMessage(text, playMessageAudio);
      }
    } catch (error) {
      console.error('Error processing voice:', error);
    }
  };

  // Xử lý navigate đến màn hình đăng ký
  const handleNavigateToRegister = () => {
    router.push('/(auth)/sign-up');
  };

  // Thêm handler cho đánh giá
  const handleEvaluate = async () => {
    // Format messages trước khi gửi đi đánh giá
    const formattedMessages: EvaluationMessage[] = messages.map(msg => ({
      isUser: msg.isUser,
      text: msg.text
    }));
    
    const result = await evaluateEnglishProficiency(formattedMessages);
    console.log(result);
    
    // Lưu trình độ tiếng Anh vào local storage nếu đánh giá thành công
    if (result) {
      const localUserStore = useLocalUserStore.getState();
      localUserStore.setUserData({ level: result.level });
      await localUserStore.saveToStorage();
      console.log('Đã lưu trình độ tiếng Anh:', result.level);

      console.log(localUserStore.getUserData());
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

        {/* Lesson Completed UI */}
        {isLessonCompleted ? (
          <View className="p-4 border-t border-gray-200 bg-blue-50">
            <Text className="text-center font-medium text-lg mb-3 text-blue-800">
              Chúc mừng! Bạn đã hoàn thành bài học.
            </Text>
            
            {!englishLevel ? (
              <TouchableOpacity 
                onPress={handleEvaluate}
                className="bg-blue-500 rounded-full py-3 px-6 mb-3"
                disabled={isEvaluating}
              >
                <Text className="text-white text-center font-medium">
                  {isEvaluating ? "Đang đánh giá..." : "Đánh giá trình độ tiếng Anh"}
                </Text>
              </TouchableOpacity>
            ) : (
              <View className="bg-white rounded-lg p-4 mb-3">
                <Text className="text-lg font-bold text-center mb-2 text-blue-800">
                  Trình độ: {englishLevel.level}
                </Text>
                <Text className="text-gray-700 text-center">
                  {englishLevel.rationale}
                </Text>
              </View>
            )}

            <TouchableOpacity 
              onPress={handleNavigateToRegister}
              className="bg-green-500 rounded-full py-3 px-6"
            >
              <Text className="text-white text-center font-medium">
                Đăng ký ngay để cải thiện trình độ
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Input Area */
          <View className="flex-row items-center p-4 border-t border-gray-200">
            <TouchableOpacity 
              onPress={() => setShowTextInput(true)}
              className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
              disabled={isLessonCompleted}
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
                  editable={!isLoading && !isLessonCompleted}
                />
                <TouchableOpacity 
                  onPress={() => setShowTextInput(false)}
                  className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
                  disabled={isLessonCompleted}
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
                  disabled={isLoading || isProcessing || isLessonCompleted}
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
              disabled={!inputMessage.trim() || isLoading || isLessonCompleted}
              className={`w-10 h-10 rounded-full items-center justify-center ${
                !inputMessage.trim() || isLoading || isLessonCompleted ? 'bg-gray-300' : 'bg-blue-500'
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Ionicons name="send" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
