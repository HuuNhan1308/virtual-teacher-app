import React, { useState, useEffect, useRef, useMemo } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, BackHandler, Modal } from "react-native";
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
import { getFeedBack } from "@/services/feedbackServices";
import { isLastLessonInLevel } from "@/services/lessonPlanService"; 
import { updateProfile } from "@/services/userServices";
export default function Chat() {
  const router = useRouter();
  const { conversationId, progress, lesssonTitle, lessonId, isEntranceTest } = useLocalSearchParams<{conversationId: string, progress: string, lesssonTitle: string, lessonId: string, isEntranceTest: string}>();
  const [inputMessage, setInputMessage] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);
  const [showMessageArea, setShowMessageArea] = useState(false);
  const initialProgress = progress ? parseInt(progress, 10) : 0;
  const [feedback, setFeedback] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [isLastLesson, setIsLastLesson] = useState(false);
  const [levelUpNotification, setLevelUpNotification] = useState("");
  const [waitingSpeechBatch, setWaitingSpeechBatch] = useState(false);

  
  // Initialize socket connection
  const { isConnected, emit } = useSocket({
    url: backendConfig.wsUrl,
    events: {
      'display-message': (message: Message) => {
        console.log('[Chat] New message:', message);
        // Check if message with this ID already exists
        if (message.id && messages.some(m => m.id === message.id)) {
          console.log('[Chat] Skipping duplicate message:', message.id);
          return;
        }
        setMessages(prevMessages => [...prevMessages, message]);
        setCurrentPlayingId(message.id || null);
      },
      'display-entrance-interaction': (data: { message: string, id: string, conversationScriptId: string }) => {
        console.log('[Chat] New entrance interaction:', data);
        // Check if message with this ID already exists
        if (data.id && messages.some(m => m.id === data.id)) {
          console.log('[Chat] Skipping duplicate entrance interaction:', data.id);
          return;
        }
        setMessages(prevMessages => [...prevMessages, {
          id: data.id,
          message: data.message,
          role: 'TEACHER',
          conversationScriptId: data.conversationScriptId
        }]);
        setCurrentPlayingId(data.id || null);
      },
      'finish-audio-lipsync': (data: { id: string }) => {
        console.log('[Chat] Finished playing');
        resetPlaybackState();
      },
      'start-speech-batch': (data: { total: number, isRepeatMessage: boolean }) => {
        console.log('[Chat] Start speech batch:', data);
        setWaitingSpeechBatch(true);
      },
      'finish-speech-batch': () => {
        console.log('[Chat] Finish speech batch');
        setWaitingSpeechBatch(false);
      }
    }
  });

  // Join room when socket is connected and conversationId is available
  useEffect(() => {
    if (isConnected && conversationId) {
      // Join the conversation room
      console.log(`Joining conversation: ${conversationId}`);
      emit('join', { conversationId: conversationId });
    }
  }, [isConnected, conversationId]);
  
  // Use different hooks based on whether it's an entrance test or not
  const entranceTestChat = isEntranceTest === "true" 
    ? useEntranceTestChat(conversationId || '', initialProgress) 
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
    evaluateEnglishProficiency,
    handleAssessmentLevelUp
  } = useEnglishEvaluation();
  
  const {
    isRecording,
    isProcessing,
    startRecording,
    stopRecording
  } = useSpeechToText();
  
  const {
    currentPlayingId,
    setCurrentPlayingId,
    playMessageAudio,
    resetPlaybackState,
  } = useTextToSpeech(conversationId);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // Handle initial progress 100% case - fetch existing feedback
  useEffect(() => {
    checkIsLastLessonInLevel();

    const currentProgress = parseInt(progress || '0', 10);
    if (currentProgress >= 100 && isEntranceTest !== "true") {
      fetchFeedback();
    }
    
  }, []);

  // Handle when lesson is completed during conversation
  useEffect(() => {
    if (isLessonCompleted && isEntranceTest !== "true") {
      fetchFeedback();
      setShowMessageArea(true);
    } else if (isLessonCompleted) {
      setShowMessageArea(true);
    }
    if (isLastLesson && isLessonCompleted) { 
      handleAssLevelUp();
    }
  }, [isLessonCompleted]);

  const fetchFeedback = async () => {
    try {
      setFeedbackLoading(true);
      const response = await getFeedBack(conversationId);
      if (response && response.data) {
        setFeedback(response.data);
      }
    } catch (error) {
      console.error("Error fetching feedback:", error);
    } finally {
      setFeedbackLoading(false);
    }
  };
  
  const checkIsLastLessonInLevel = async () => {
    const response = await isLastLessonInLevel(conversationId);
    console.log("response isLastLessonInLevel", response?.isLast);
    if (response) {
      setIsLastLesson(response.isLast);
    }
  };

  // Xử lý khi người dùng nhấn gửi tin nhắn
  const handleSend = async () => {
    // Don't allow sending messages during step transitions
    if (!inputMessage.trim() || isLessonCompleted || isChangingStep) return;
    
    const text = inputMessage;
    setInputMessage("");
    await sendMessage(text);
  };

  // Xử lý khi người dùng dừng ghi âm
  const handleStopRecording = async () => {
    try {
      // Don't allow recording during step transitions
      if (!isRecording || isLessonCompleted || isChangingStep) return;
      
      const text = await stopRecording();
      
      if (text) {
        await sendMessage(text);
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

  const handleAssLevelUp = async () => {
    const formattedMessages: EvaluationMessage[] = messages.map(msg => ({
      isUser: msg.role === 'LEARNER',
      text: msg.message || ''
    }));
    const result = await handleAssessmentLevelUp(formattedMessages);
    if (result) {
      const localUserStore = useLocalUserStore.getState();
      if (result.isLevelUp) { 
        
        localUserStore.setProfileData({ level: result.nextLevel });
        const user = useLocalUserStore.getState().getAccount();
        await updateProfile({level: result.nextLevel, ...user.profile});
        localUserStore.logAccountData();

        alert("You have leveled up to " + result.nextLevel);
      } else {
        setLevelUpNotification(result?.feedback || "");
        alert(result?.feedback || "");
      }
    }
  }   

  // Toggle hiển thị message area
  const toggleMessageArea = () => {
    // Không cho phép thu gọn khi bài học đã hoàn thành
    if (isLessonCompleted) return;
    
    setShowMessageArea(!showMessageArea);
  };

  // Memoize the WebView component to prevent unnecessary reloads
  const memoizedWebView = useMemo(() => {
    const virtualTeacher = useLocalUserStore.getState().getAccount().profile?.virtualTeacher;
    console.log('[Chat] Virtual teacher:', virtualTeacher);
    return (
      <WebView
        source={{ uri: `${backendConfig.threeDModelUrl}/${virtualTeacher?.isMale ? "hoho" : "sage"}/${conversationId}` }}
        mediaPlaybackRequiresUserAction={false}
        startInLoadingState={true}
        renderLoading={() => (
          <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center bg-white">
            <ActivityIndicator size="large" color="#4F46E5" />
          </View>
        )}
      />
    );
  }, [backendConfig.threeDModelUrl, conversationId]);
  // Toggle feedback modal
  const toggleFeedback = () => {
    setShowFeedback(!showFeedback);
  };

  // Get star rating based on rating point
  const renderRatingStars = (rating: number) => {
    const stars = [];
    const maxRating = 5;
    
    for (let i = 1; i <= maxRating; i++) {
      stars.push(
        <Ionicons 
          key={i}
          name={i <= rating ? "star" : "star-outline"} 
          size={24} 
          color={i <= rating ? "#FBBF24" : "#D1D5DB"} 
        />
      );
    }
    
    return (
      <View className="flex-row justify-center my-3">
        {stars}
      </View>
    );
  };

  // Determine if we should show the feedback button
  const shouldShowFeedbackButton = () => {
    const currentProgress = parseInt(progress || '0', 10);
    return (currentProgress >= 100 || isLessonCompleted) && isEntranceTest !== "true";
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f5]">
      {/* Back Button */}
      <View className="flex-row items-center justify-between px-4 py-2">
        <TouchableOpacity
          onPress={() => router.replace({
            pathname: isEntranceTest === "true" ? "/" : "/lesson-detail",
            params: isEntranceTest === "true" ? {} : {
              lessonId: lessonId
            }
          })}
          className="items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm"
        >
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </TouchableOpacity>
        
        {/* Feedback Button */}
        {shouldShowFeedbackButton() && (
          <TouchableOpacity
            onPress={toggleFeedback}
            className="items-center justify-center ml-auto w-10 h-10 bg-white rounded-full shadow-sm"
            disabled={feedbackLoading}
          >
            <Ionicons name="chatbox-ellipses" size={22} color={feedbackLoading ? "#D1D5DB" : "#4F46E5"} />
            {feedback && (
              <View className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></View>
            )}
          </TouchableOpacity>
        )}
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
          <Text className="font-medium text-lg text-gray-800">{isEntranceTest === "true" ? "Entrance Test" : lesssonTitle}</Text>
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
                onStop={message.role === 'TEACHER' ? () => {
                  resetPlaybackState();
                  emit('stop-audio-lipsync', null);
                } : undefined}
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
              {isEntranceTest === "true" 
                ? "Congratulations! You have completed the test." 
                : "Congratulations! You have completed the lesson."}
            </Text>
            
            {isEntranceTest === "true" ? (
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
                  editable={!isLoading && !isLessonCompleted && !waitingSpeechBatch}
                />
              </View>
            ) : (
              <View className="flex-1 items-center">
                <TouchableOpacity 
                  onPressIn={startRecording}
                  onPressOut={handleStopRecording}
                  className={`w-12 h-12 ${waitingSpeechBatch ? 'bg-gray-300' : isRecording ? 'bg-red-500' : 'bg-blue-500'} rounded-full items-center justify-center`}
                  disabled={isLoading || isProcessing || isLessonCompleted || waitingSpeechBatch}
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
              disabled={!inputMessage.trim() || isLoading || isLessonCompleted || isChangingStep || waitingSpeechBatch}
              className={`w-10 h-10 rounded-full items-center justify-center ${
                !inputMessage.trim() || isLoading || isLessonCompleted || isChangingStep || waitingSpeechBatch ? 'bg-gray-300' : 'bg-blue-500'
              }`}
            >
              {isLoading || waitingSpeechBatch ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Ionicons name="send" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Feedback Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showFeedback}
        onRequestClose={toggleFeedback}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-slate-800">Teacher's Feedback</Text>
              <TouchableOpacity onPress={toggleFeedback} className="p-2">
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {feedbackLoading ? (
              <View className="items-center justify-center py-8">
                <ActivityIndicator size="large" color="#4F46E5" />
                <Text className="text-sm text-slate-500 mt-4">
                  {feedback ? "Updating feedback..." : "Generating feedback..."}
                </Text>
              </View>
            ) : feedback ? (
              <View>
                {renderRatingStars(feedback.ratingPoint)}
                
                <ScrollView style={{ maxHeight: 300 }} className="bg-slate-50 p-4 rounded-xl mb-4">
                  <Text className="text-slate-800 leading-5">
                    {feedback.feedbackText}
                  </Text>
                </ScrollView>
                
                <TouchableOpacity 
                  onPress={toggleFeedback}
                  className="bg-indigo-600 rounded-full py-3"
                >
                  <Text className="text-white text-center font-medium">
                    Got it
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="items-center justify-center py-8">
                <Text className="text-sm text-slate-500">
                  No feedback available yet.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}