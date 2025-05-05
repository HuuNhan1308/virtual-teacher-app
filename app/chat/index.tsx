import React, { useState, useEffect, useRef } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, BackHandler } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";
import useEnglishEvaluation from "@/hooks/useEnglishEvaluation";
import useLocalUserStore from "@/store/LocalUserStore";
import { Message } from "@/components";
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EvaluationMessage } from '@/types';
import { WebView } from 'react-native-webview';
import { backendConfig } from "@/config/config";

export default function Chat() {
  const router = useRouter();
  const { conversationId, progress, lesssonTitle, lessonId } = useLocalSearchParams<{conversationId: string, progress: string, lesssonTitle: string, lessonId: string}>();
  const [inputMessage, setInputMessage] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);
  const [showMessageArea, setShowMessageArea] = useState(false);
  
  const { 
    messages, 
    isLoading, 
    showTextInput, 
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt
  } = useChat(conversationId || 'ENTRANCE_TEST', progress ? parseInt(progress, 10) : 0);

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
    stopPlayback,
  } = useTextToSpeech();

  // Scroll to bottom whenever messages change
  useEffect(() => {
    console.log('conversationId', conversationId)
    
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);
  
  // useEffect(() => {
  //   // Chỉ phát khi loading hoàn tất và chưa phát trước đó
  //   if (!isLoadingPrompt && messages.length > 0) {
  //     const openingMessage = messages[0];
  //     // Đảm bảo tin nhắn đầu tiên là từ hệ thống (không phải từ user)
  //     if (!openingMessage.isUser) {
  //       playMessageAudio(openingMessage);
  //     }
  //   }
  // }, [isLoadingPrompt]);

  // Tự động mở rộng message area khi bài học hoàn thành
  useEffect(() => {
    const account = useLocalUserStore.getState().getAccount();

    if (isLessonCompleted) {
      setShowMessageArea(true);
    }
  }, [isLessonCompleted]);

  // Xử lý khi người dùng nhấn gửi tin nhắn
  const handleSend = async () => {
    if (!inputMessage.trim() || isLessonCompleted) return;
    
    const text = inputMessage;
    setInputMessage("");
    await sendMessage(text, async (message) => {
      if (!message.isUser) {
        await playMessageAudio(message);
      }
    });
  };

  // Xử lý khi người dùng dừng ghi âm
  const handleStopRecording = async () => {
    try {
      if (!isRecording || isLessonCompleted) return;
      
      const text = await stopRecording();
      
      if (text) {
        await sendMessage(text, async (message) => {
          if (!message.isUser) {
            await playMessageAudio(message);
          }
        });
      }
    } catch (error) {
      console.error('Error processing voice:', error);
    }
  };

  // Thêm handler cho đánh giá
  const handleEvaluate = async () => {
    // Format messages trước khi gửi đi đánh giá
    const formattedMessages: EvaluationMessage[] = messages.map(msg => ({
      isUser: msg.isUser,
      text: msg.text
    }));
    
    const result = await evaluateEnglishProficiency(formattedMessages);
    
    // Lưu trình độ tiếng Anh vào local storage nếu đánh giá thành công
    if (result) {
      const localUserStore = useLocalUserStore.getState();
      localUserStore.setProfileData({ level: result.level });
      localUserStore.logAccountData();
      console.log('Đã lưu trình độ tiếng Anh:', result.level);
    }
  };

  // Toggle hiển thị message area
  const toggleMessageArea = () => {
    // Không cho phép thu gọn khi bài học đã hoàn thành
    if (isLessonCompleted) return;
    
    setShowMessageArea(!showMessageArea);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f5]">
      {/* Back Button */}
      <View className="flex-row items-center px-4 py-2">
        <TouchableOpacity
          onPress={() => router.replace({
            pathname: "/lesson-detail",
            params: {
              lessonId: lessonId
            }
          })}
          className="items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm"
        >
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      {/* Container chứa model 3D */}
      <View className={`flex-1 bg-white m-4 mt-2 mb-2 rounded-[20px] overflow-hidden shadow-lg relative`}>
        {isLoadingPrompt ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#4F46E5" />
            <Text className="mt-4 text-gray-600 font-medium text-base text-center px-4">
              Waiting for teachers join to class...
            </Text>
          </View>
        ) : (
          <View className="flex-1 w-full h-full">
            <WebView
              source={{ uri: backendConfig.threeDModelUrl }}
              mediaPlaybackRequiresUserAction={false}
              startInLoadingState={true}
              // injectedJavaScript={`
              //   (function() {
              //     const consoleLog = window.console.log;
              //     const consoleError = window.console.error;
              //     const consoleWarn = window.console.warn;
                  
              //     window.console.log = function(...args) {
              //       consoleLog(...args);
              //       window.ReactNativeWebView.postMessage('LOG: ' + JSON.stringify(args));
              //     };
                  
              //     window.console.error = function(...args) {
              //       consoleError(...args);
              //       window.ReactNativeWebView.postMessage('ERROR: ' + JSON.stringify(args));
              //     };
                  
              //     window.console.warn = function(...args) {
              //       consoleWarn(...args);
              //       window.ReactNativeWebView.postMessage('WARN: ' + JSON.stringify(args));
              //     };
                  
              //     window.onerror = function(message, source, lineno, colno, error) {
              //       window.ReactNativeWebView.postMessage('UNCAUGHT ERROR: ' + JSON.stringify({message, source, lineno, colno}));
              //       return true;
              //     };
              //   })();
              //   true;
              // `}
              // onError={(syntheticEvent) => {
              //   const { nativeEvent } = syntheticEvent;
              //   console.error('WebView error: ', nativeEvent);
              // }}
              // onMessage={(event) => {
              //   console.log('WebView message: ', event.nativeEvent.data);
              // }}
              renderLoading={() => (
                <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center bg-white">
                  <ActivityIndicator size="large" color="#4F46E5" />
                </View>
              )}
            />
          </View>
        )}
      </View>

      {/* Chat Container */}
      <View className={`bg-white m-4 mt-2 mb-4 rounded-[20px] shadow-lg flex ${!showMessageArea && !isLessonCompleted ? 'flex-[0.2]' : 'flex-1'}`}>
        {/* Header với nút ẩn/hiện */}
        <View className="flex-row justify-between items-center px-4 py-2 border-b border-gray-200">
          <Text className="font-medium text-lg text-gray-800">{lesssonTitle}</Text>
          <TouchableOpacity 
            onPress={toggleMessageArea}
            className="w-8 h-8 items-center justify-center"
            disabled={isLessonCompleted}
          >
            <Ionicons 
              name={showMessageArea ? "chevron-down-outline" : "chevron-up-outline"} 
              size={24} 
              color={isLessonCompleted ? "#D1D5DB" : "#4F46E5"} 
            />
          </TouchableOpacity>
        </View>

        {/* Messages Area*/}
        <View style={{ 
          flex: showMessageArea ? 1 : 0, 
          height: showMessageArea ? undefined : 0,
          overflow: 'hidden'
        }}>
          <ScrollView 
            ref={scrollViewRef}
            className="p-4"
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
        </View>

        {/* Lesson Completed UI */}
        {isLessonCompleted ? (
          <View className="p-4 border-t border-gray-200 bg-blue-50">
            <Text className="text-center font-medium text-lg mb-3 text-blue-800">
              {conversationId === 'ENTRANCE_TEST' 
                ? "Congratulations! You have completed the test." 
                : "Congratulations! You have completed the lesson."}
            </Text>
            
            {conversationId === 'ENTRANCE_TEST' ? (
              // Show evaluation and registration UI for entrance test
              <>
                {!englishLevel ? (
                  <TouchableOpacity 
                    onPress={handleEvaluate}
                    className="bg-blue-500 rounded-full py-3 px-6 mb-3"
                    disabled={isEvaluating}
                  >
                    <Text className="text-white text-center font-medium">
                      {isEvaluating ? "Evaluating..." : "Evaluate english level"}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={{maxHeight: 200}} className="mb-3">
                    <ScrollView className="bg-white rounded-lg p-4">
                      <Text className="text-lg font-bold text-center mb-2 text-blue-800">
                        Level: {englishLevel.level}
                      </Text>
                      <Text className="text-gray-700 text-center">
                        {englishLevel.rationale}
                      </Text>
                    </ScrollView>
                  </View>
                )}

                <TouchableOpacity 
                  onPress={() => router.push('/auth/sign-up')}
                  className="bg-green-500 rounded-full py-3 px-6"
                >
                  <Text className="text-white text-center font-medium">
                    Register now to improve your English level
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              // Show Complete Lesson button for regular lessons
              <TouchableOpacity 
                onPress={() => router.back()}
                className="bg-green-500 rounded-full py-3 px-6"
              >
                <Text className="text-white text-center font-medium">
                  Complete Lesson
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          /* Input Area */
          <View className="flex-row items-center p-4 border-t border-gray-200">
            {!showTextInput ? (
              <TouchableOpacity 
                onPress={() => setShowTextInput(true)}
                className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
                disabled={isLessonCompleted}
              >
                <Ionicons name="keypad-outline" size={20} color="white" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                onPress={() => setShowTextInput(false)}
                className="w-10 h-10 bg-gray-300 rounded-full items-center justify-center"
                disabled={isLessonCompleted}
              >
                <Ionicons name="mic-outline" size={20} color="white" />
              </TouchableOpacity>
            )}

            {showTextInput ? (
              <View className="flex-1 flex-row items-center mx-2">
                <TextInput
                  className="flex-1 bg-gray-100 rounded-full px-4 py-2 mr-2"
                  placeholder="Type your message..."
                  value={inputMessage}
                  onChangeText={setInputMessage}
                  multiline
                  editable={!isLoading && !isLessonCompleted}
                />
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
                    Recording...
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
