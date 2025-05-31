import React, { useState, useEffect, useRef, useMemo } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform, BackHandler, Modal, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import useChat from "@/hooks/useChat";
import useEntranceTestChat from "@/hooks/useEntranceTestChat";
import useSpeechToText from "@/hooks/useSpeechToText";
import useTextToSpeech from "@/hooks/useTextToSpeech";
import useEnglishEvaluation from "@/hooks/useEnglishEvaluation";
import useHint from "@/hooks/useHint";
import useLocalUserStore from "@/store/LocalUserStore";
import { Message as MessageComponent } from "@/components";
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HintModal, FeedbackModal, LevelUpModal } from "@/components/modals";
import { EvaluationMessage, Message } from '@/types';
import { WebView } from 'react-native-webview';
import { backendConfig } from "@/config/config";
import useSocket from "@/hooks/useSocket";
import { getFeedBack } from "@/services/feedbackServices";
import { isLastLessonInLevel } from "@/services/lessonPlanService"; 
import { updateProfile } from "@/services/userServices";

export default function Chat() {
  const router = useRouter();
  const { conversationId, progress, lessonTitle, lessonId, isEntranceTest } = useLocalSearchParams<{conversationId: string, progress: string, lessonTitle: string, lessonId: string, isEntranceTest: string}>();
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
  const speechBatchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showEntranceTestModal, setShowEntranceTestModal] = useState(false);
  const [isWebViewLoaded, setIsWebViewLoaded] = useState(false);
  const [pendingFeedbackShow, setPendingFeedbackShow] = useState(false);
  const [levelUpModalVisible, setLevelUpModalVisible] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{nextLevel: string, feedback?: string}>({nextLevel: ''});
  const [isLevelUp, setIsLevelUp] = useState(false);
  
  // Initialize socket connection
  const { isConnected, emit } = useSocket({
    url: backendConfig.wsUrl,
    events: {
      'display-message': (message: Message) => {
        console.log('[Chat] New message:', message);
        // Check if message with this ID already exists using functional setState
        setMessages(prevMessages => {
          if (message.id && prevMessages.some(m => m.id === message.id)) {
            console.log('[Chat] Skipping duplicate message:', message.id);
            return prevMessages; // Return previous state unchanged
          }
          return [...prevMessages, message]; // Add new message
        });
        setCurrentPlayingId(message.id || null);

        // Clear any existing timeout
        clearSpeechBatchTimeout();
        
        // Set a timeout to automatically reset the state if finish-speech-batch is not received
        speechBatchTimeoutRef.current = setTimeout(() => {
          console.log('[Chat] Speech batch timeout - automatically resetting state');
          resetSpeechBatchState();
        }, 10000);
      },
      'display-entrance-interaction': (data: { message: string, id: string, conversationScriptId: string }) => {
        console.log('[Chat] New entrance interaction:', data);
        // Check if message with this ID already exists using functional setState
        setMessages(prevMessages => {
          if (data.id && prevMessages.some(m => m.id === data.id)) {
            console.log('[Chat] Skipping duplicate entrance interaction:', data.id);
            return prevMessages; // Return previous state unchanged
          }
          return [...prevMessages, {
            id: data.id,
            message: data.message,
            role: 'TEACHER',
            conversationScriptId: data.conversationScriptId
          }];
        });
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
      'finish-speech-batch': (data: { progress: number }) => {
        console.log('[Chat] Finish speech batch');
        resetSpeechBatchState();
        if (data.progress >= 100) {
          console.log('[Chat] Lesson completed');
          setIsLessonCompleted(true);
        }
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

  // Cleanup timeout on component unmount
  useEffect(() => {
    return () => {
      clearSpeechBatchTimeout();
    };
  }, []);
  
  // Use different hooks based on whether it's an entrance test or not
  const entranceTestChat = isEntranceTest === "true" 
    ? useEntranceTestChat(conversationId || '', initialProgress) 
    : null;
  const regularChat = !isEntranceTest ? useChat(conversationId || '', initialProgress) : null;
  
  // Select the appropriate chat hook
  const chatHook = isEntranceTest ? entranceTestChat! : regularChat!;

  const { 
    messages,
    setMessages,
    isLoading,
    showTextInput, 
    setShowTextInput,
    sendMessage,
    isLessonCompleted,
    setIsLessonCompleted,
    isLoadingPrompt,
    isChangingStep,
    progress: currentProgress,
  } = chatHook;

  // Use independent hint hook
  const {
    currentHint,
    isLoadingHint,
    showHint,
    getHint: getHintFromHook,
    closeHint,
    // Translation functions
    translatedHint,
    isTranslating,
    showTranslation,
    translateHint,
    setShowTranslation
  } = useHint();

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

  // Scroll to bottom when message area becomes visible
  useEffect(() => {
    if (showMessageArea) {
      scrollViewRef.current?.scrollToEnd();
    }
  }, [showMessageArea]);

  // Handle initial progress 100% case - fetch existing feedback
  useEffect(() => {
    if(isEntranceTest === "true") return;

    checkIsLastLessonInLevel();

    const currentProgress = parseInt(progress || '0', 10);
    if (currentProgress >= 100 && isEntranceTest !== "true") {
      fetchFeedback();
      setPendingFeedbackShow(true);
    }
    
  }, []);

  // Handle when lesson is completed during conversation
  useEffect(() => {
    if (isLessonCompleted && isEntranceTest !== "true") {
      fetchFeedback();
      setShowMessageArea(true);
      setPendingFeedbackShow(true);
    } else if (isLessonCompleted) {
      setShowMessageArea(true);
    }
    if (isLastLesson && isLessonCompleted) { 
      handleAssLevelUp();
    }
  }, [isLessonCompleted]);

  // Show entrance test modal when entrance test is completed
  useEffect(() => {
    if (isLessonCompleted && isEntranceTest === "true") {
      setShowEntranceTestModal(true);
    }
  }, [isLessonCompleted, isEntranceTest]);

  // Automatically evaluate English level when entrance test modal shows
  useEffect(() => {
    if (showEntranceTestModal && !englishLevel && !isEvaluating) {
      handleEvaluate();
    }
  }, [showEntranceTestModal]);

  // Show feedback modal after WebView loads and we have pending feedback
  useEffect(() => {
    if (isWebViewLoaded && pendingFeedbackShow && !feedbackLoading) {
      setShowFeedback(true);
      setPendingFeedbackShow(false);
    }
  }, [isWebViewLoaded, pendingFeedbackShow, feedbackLoading]);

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
    setLevelUpData({nextLevel: result.nextLevel, feedback: result?.feedback});
    if (result) {
      const localUserStore = useLocalUserStore.getState();
      if (result.isLevelUp) {
        setIsLevelUp(true);
        localUserStore.setProfileData({ level: result.nextLevel });
        const user = useLocalUserStore.getState().getAccount();
        await updateProfile({level: result.nextLevel, ...user.profile});
      }
      else {
        setIsLevelUp(false);
      }
      setLevelUpModalVisible(true);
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
        allowsInlineMediaPlayback={true}
        startInLoadingState={true}
        onLoadEnd={() => {
          console.log('[Chat] WebView finished loading');
          setIsWebViewLoaded(true);
        }}
        renderLoading={() => (
          <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center bg-white">
            <ActivityIndicator size="large" color="#4F46E5" />
          </View>
        )}
      />
    );
  }, [conversationId]);
  // Toggle feedback modal
  const toggleFeedback = () => {
    setShowFeedback(!showFeedback);
  };

  // Determine if we should show the feedback button
  const shouldShowFeedbackButton = () => {
    const currentProgress = parseInt(progress || '0', 10);
    return (currentProgress >= 100 || isLessonCompleted) && isEntranceTest !== "true";
  };

  // Cleanup function for speech batch timeout
  const clearSpeechBatchTimeout = () => {
    if (speechBatchTimeoutRef.current) {
      clearTimeout(speechBatchTimeoutRef.current);
      speechBatchTimeoutRef.current = null;
    }
  };

  // Reset speech batch state with cleanup
  const resetSpeechBatchState = () => {
    setWaitingSpeechBatch(false);
    clearSpeechBatchTimeout();
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f5]">
      {/* Top Buttons */}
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
        
        <View className="flex-row">
          {/* Hint Button - Available for both regular lessons and entrance tests */}
          {messages.length > 0 && !isLessonCompleted && (
            <TouchableOpacity
              onPress={() => {
                // Get context based on lesson type and step
                let context = `We are in the topic of ${lessonTitle} \n`;
                if (isEntranceTest === "true") {
                  context = 'Focus on responding naturally and showing your English level during this entrance test.';
                } else {
                  const currentStep = (regularChat as any)?.currentStep;
                  if (currentStep === 1) {
                    context = 'Focus on understanding and responding to basic conversation starters and introductions.';
                  } else if (currentStep === 2) {
                    context = 'Practice using specific sentence structures and grammar patterns in your responses.';
                  } else if (currentStep === 3) {
                    context = 'Engage in role-play conversation using the sentence structures you\'ve learned.';
                  }
                }


                getHintFromHook(messages, context);
              }}
              className="items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm mr-2"
              disabled={isLoadingHint}
            >
              <Ionicons 
                name={isLoadingHint ? "hourglass-outline" : "bulb-outline"} 
                size={22} 
                color={isLoadingHint ? "#D1D5DB" : "#FFA500"} 
              />
            </TouchableOpacity>
          )}
          
          {/* Feedback Button */}
          {shouldShowFeedbackButton() && (
            <TouchableOpacity
              onPress={toggleFeedback}
              className="items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm"
              disabled={feedbackLoading}
            >
              <Ionicons name="chatbox-ellipses" size={22} color={feedbackLoading ? "#D1D5DB" : "#4F46E5"} />
              {feedback && (
                <View className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View className="flex-1">
        {/* Container chứa model 3D */}
        <View className={`bg-white m-4 mt-2 mb-2 rounded-[20px] overflow-hidden shadow-lg relative ${showMessageArea ? 'flex-1' : 'flex-[3]'}`}>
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
        <View className={`bg-white m-4 mt-2 mb-4 rounded-[20px] shadow-lg ${showMessageArea ? 'flex-1' : 'flex-none'}`}>
          {/* Header với nút ẩn/hiện */}
          <View className="flex-row justify-between items-center px-4 py-2 border-b border-gray-200">
            <Text className="flex-1 font-medium text-lg text-gray-800" ellipsizeMode='tail' numberOfLines={1}>
              {isEntranceTest === "true" ? "Entrance Test" : lessonTitle}
            </Text>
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
          <ScrollView 
              ref={scrollViewRef}
              className="p-4"
              contentContainerStyle={{ 
                flexGrow: 1,
                paddingBottom: isRecording ? 60 : 20,
              }}
              style={{
                display: showMessageArea ? 'flex' : 'none'
              }}
            >
              {messages.map((message) => (
                <MessageComponent
                  key={message.id}
                  message={message}
                  onPlay={message.role === 'TEACHER' ? playMessageAudio : undefined}
                  onStop={message.role === 'TEACHER' ? () => {
                    resetPlaybackState();
                    resetSpeechBatchState();
                    emit('stop-audio-lipsync', null);
                  } : undefined}
                  isPlaying={message.id !== undefined && currentPlayingId === message.id}
                />
              ))}
              
              <View style={{ height: isRecording ? 40 : 20 }} />
            </ScrollView>

          {/* Lesson Completed UI */}
          {isLessonCompleted && isEntranceTest !== "true" ? (
            <View className="p-4 bg-blue-50">
              <Text className="text-center font-medium text-lg mb-3 text-blue-800">
                Congratulations! You have completed the lesson.
              </Text>
              
              {/* Show Complete Lesson button for regular lessons */}
              <TouchableOpacity 
                onPress={() => router.back()}
                className="bg-green-500 rounded-full py-3 px-6"
              >
                <Text className="text-white text-center font-medium">
                  Complete Lesson
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Input Area */
            <View className={`flex flex-row items-center p-4 ${showMessageArea ? 'border-t border-gray-200' : ''}`}>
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
      </View>
      

      {/* Hint Modal */}
      <HintModal
        visible={showHint}
        onClose={closeHint}
        currentHint={currentHint}
        translatedHint={translatedHint}
        isTranslating={isTranslating}
        showTranslation={showTranslation}
        onTranslate={translateHint}
        setShowTranslation={setShowTranslation}
      />

      {/* Feedback Modal */}
      <FeedbackModal
        visible={showFeedback}
        onClose={toggleFeedback}
        feedback={feedback}
        feedbackLoading={feedbackLoading}
      />

      {/* Entrance Test Completion Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showEntranceTestModal}
        onRequestClose={() => setShowEntranceTestModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-lg m-6 p-6 w-5/6 max-w-md">
            <Text className="text-center font-bold text-xl mb-4 text-blue-800">
              Congratulations! You have completed the test.
            </Text>
            
            {isEvaluating ? (
              <View className="mb-4 items-center">
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text className="text-center text-gray-600 mt-2">
                  Evaluating your English level...
                </Text>
              </View>
            ) : englishLevel ? (
              <View style={{maxHeight: 200}} className="mb-4">
                <ScrollView className="bg-gray-50 rounded-lg p-4">
                  <Text className="text-lg font-bold text-center mb-2 text-blue-800">
                    Level: {englishLevel.level}
                  </Text>
                  <Text className="text-gray-700 text-center">
                    {englishLevel.rationale}
                  </Text>
                </ScrollView>
              </View>
            ) : null}

            <TouchableOpacity 
              onPress={() => {
                setShowEntranceTestModal(false);
                router.push('/auth/sign-up');
              }}
              className="bg-green-500 rounded-full py-3 px-6 mb-3"
            >
              <Text className="text-white text-center font-medium">
                Register now to improve your English
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Level Up Modal */}
      <LevelUpModal
        visible={levelUpModalVisible}
        isLevelUp={isLevelUp}
        onClose={() => setLevelUpModalVisible(false)}
        nextLevel={levelUpData?.nextLevel}
        feedback={levelUpData?.feedback}
      />
    </SafeAreaView>
  );
}