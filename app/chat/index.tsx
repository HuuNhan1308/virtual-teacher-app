import React, { useState, useEffect, useRef, useMemo } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, BackHandler } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useEntranceTestChat from "@/hooks/useEntranceTestChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";
import useEnglishEvaluation from "@/hooks/useEnglishEvaluation";
import useLocalUserStore from "@/store/LocalUserStore";
import { Message as MessageComponent } from "@/components";
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EvaluationMessage, Message } from '@/types';
import { WebView } from 'react-native-webview';
import { backendConfig } from "@/config/config";
import useSocket from "@/hooks/useSocket";

export default function Chat() {
  const router = useRouter();
  const { conversationId, progress, lesssonTitle, lessonId } = useLocalSearchParams<{conversationId: string, progress: string, lesssonTitle: string, lessonId: string}>();
  const [inputMessage, setInputMessage] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);
  const [showMessageArea, setShowMessageArea] = useState(false);
  const initialProgress = progress ? parseInt(progress, 10) : 0;
  const isEntranceTest = conversationId === 'ENTRANCE_TEST';
  
  // Generate a unique timestamp for entrance test
  const entranceTestTimestamp = useMemo(() => Date.now(), []);
  
  // Initialize socket connection
  const { isConnected, emit } = useSocket({
    url: backendConfig.wsUrl,
    events: {
      'display-message': (message: Message) => {
        console.log('[Chat] New message:', message);
        setMessages(prevMessages => [...prevMessages, message]);
      },
      'display-entrance-interaction': (data: { message: string, id: string }) => {
        console.log('[Chat] New entrance interaction:', data);
        setMessages(prevMessages => [...prevMessages, {
          id: data.id,
          message: data.message,
          role: 'TEACHER'
        }]);
      }
    }
  });

  // Join room when socket is connected and conversationId is available
  useEffect(() => {
    if (isConnected && conversationId) {
      // For entrance test, create a unique room ID with timestamp
      const roomId = isEntranceTest 
        ? `ENTRANCE_TEST_${entranceTestTimestamp}`
        : conversationId;
        
      // Join the conversation room
      console.log(`Joining conversation: ${roomId}`);
      emit('join', { conversationId: roomId });
    }
  }, [isConnected, conversationId, isEntranceTest, entranceTestTimestamp]);
  
  // Use different hooks based on whether it's an entrance test or not
  const entranceTestChat = isEntranceTest 
    ? useEntranceTestChat(`ENTRANCE_TEST_${entranceTestTimestamp}`, initialProgress) 
    : null;
  const regularChat = !isEntranceTest ? useChat(conversationId || '', initialProgress) : null;
  
  // Select the appropriate chat hook
  const { 
    messages,
    setMessages,
    isLoading, 
    showTextInput, 
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    isLoadingPrompt,
    isChangingStep,
    progress: currentProgress,
  } = isEntranceTest ? entranceTestChat! : regularChat!;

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
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // Tự động mở rộng message area khi bài học hoàn thành
  useEffect(() => {
    if (isLessonCompleted) {
      setShowMessageArea(true);
    }
  }, [isLessonCompleted]);

  // Xử lý khi người dùng nhấn gửi tin nhắn
  const handleSend = async () => {
    // Don't allow sending messages during step transitions
    if (!inputMessage.trim() || isLessonCompleted || isChangingStep) return;
    
    const text = inputMessage;
    setInputMessage("");
    await sendMessage(text, async (message) => {
      if (message.role === 'TEACHER') {
        await playMessageAudio(message);
      }
    });
  };

  // Xử lý khi người dùng dừng ghi âm
  const handleStopRecording = async () => {
    try {
      // Don't allow recording during step transitions
      if (!isRecording || isLessonCompleted || isChangingStep) return;
      
      const text = await stopRecording();
      
      if (text) {
        await sendMessage(text, async (message) => {
          if (message.role === 'TEACHER') {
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
      isUser: msg.role === 'LEARNER',
      text: msg.message || ''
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

  // Memoize the WebView component to prevent unnecessary reloads
  const memoizedWebView = useMemo(() => {
    // For entrance test, use the same timestamp to match the socket room
    const webViewUri = isEntranceTest 
      ? `${backendConfig.threeDModelUrl}/sage/ENTRANCE_TEST_${entranceTestTimestamp}`
      : `${backendConfig.threeDModelUrl}/sage/${conversationId}`;
      
    return (
      <WebView
        source={{ uri: webViewUri }}
        mediaPlaybackRequiresUserAction={false}
        startInLoadingState={true}
        renderLoading={() => (
          <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center bg-white">
            <ActivityIndicator size="large" color="#4F46E5" />
          </View>
        )}
      />
    );
  }, [backendConfig.threeDModelUrl, conversationId, isEntranceTest, entranceTestTimestamp]);

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f5]">
      {/* Back Button */}
      <View className="flex-row items-center justify-between px-4 py-2">
        <TouchableOpacity
          onPress={() => router.replace({
            pathname: isEntranceTest ? "/" : "/lesson-detail",
            params: isEntranceTest ? {} : {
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
        <View className="flex-1 w-full h-full">
          {memoizedWebView}
          
          {/* Overlay for initial loading */}
          {isLoadingPrompt && (
            <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center bg-white bg-opacity-80">
              <ActivityIndicator size="large" color="#4F46E5" />
              <Text className="mt-4 text-gray-600 font-medium text-base text-center px-4">
                Waiting for teachers join to class...
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Chat Container */}
      <View className={`bg-white m-4 mt-2 mb-4 rounded-[20px] shadow-lg flex ${!showMessageArea && !isLessonCompleted ? 'flex-[0.2]' : 'flex-1'}`}>
        {/* Header với nút ẩn/hiện */}
        <View className="flex-row justify-between items-center px-4 py-2 border-b border-gray-200">
          <Text className="font-medium text-lg text-gray-800">{isEntranceTest ? "Entrance Test" : lesssonTitle}</Text>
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
              <MessageComponent
                key={message.id}
                message={message}
                onPlay={message.role === 'TEACHER' ? playMessageAudio : undefined}
                onStop={message.role === 'TEACHER' ? stopPlayback : undefined}
                isPlaying={message.id !== undefined && currentPlayingId === message.id}
              />
            ))}
            
            <View style={{ height: isRecording ? 40 : 20 }} />
          </ScrollView>
        </View>

        {/* Lesson Completed UI */}
        {isLessonCompleted ? (
          <View className="p-4 border-t border-gray-200 bg-blue-50">
            <Text className="text-center font-medium text-lg mb-3 text-blue-800">
              {isEntranceTest 
                ? "Congratulations! You have completed the test." 
                : "Congratulations! You have completed the lesson."}
            </Text>
            
            {isEntranceTest ? (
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
              disabled={!inputMessage.trim() || isLoading || isLessonCompleted || isChangingStep}
              className={`w-10 h-10 rounded-full items-center justify-center ${
                !inputMessage.trim() || isLoading || isLessonCompleted || isChangingStep ? 'bg-gray-300' : 'bg-blue-500'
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