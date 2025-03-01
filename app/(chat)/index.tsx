import { Canvas } from "@react-three/fiber/native";
import React, { Suspense, useState, useRef, useEffect } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment, OrbitControls } from "@react-three/drei/native";
import { Ionicons } from '@expo/vector-icons';
import { speechToText } from "@/services/chatServices";
import { ApiResponse, ChatMessage } from "@/types";
import useLocalUserStore from "@/store/LocalUserStore";
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import useAPIKeyStore from "@/store/APIKeyStore";

interface Message {
  id: number;
  text: string | null;
  isUser: boolean;
}

export default function Chat() {
  const { fullname, isMale, age, level, hobbies } = useLocalUserStore();
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: `Hi ${fullname}, I'm your virtual teacher, how can I help you today?`, isUser: false },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [showTextInput, setShowTextInput] = useState(false);

  // Tạo ref cho ScrollView
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Theo dõi thay đổi của messages để scroll xuống dưới
  useEffect(() => {
    if (scrollViewRef.current) {
      // Đợi một chút để đảm bảo UI đã render
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputMessage.trim()) return;
    
    const text = inputMessage;
    setInputMessage(""); // Xóa input ngay lập tức
    await processUserMessage(text);
  };

  async function startRecording() {
    try {
      // Đặt trạng thái ghi âm trước khi bắt đầu ghi âm thực sự
      setIsRecording(true);
      
      // Xin quyền sử dụng microphone
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        setIsRecording(false); // Reset trạng thái nếu không được cấp quyền
        alert('Cần cấp quyền truy cập microphone để sử dụng tính năng này');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
      setIsRecording(false); // Reset trạng thái nếu có lỗi
    }
  }

  async function stopRecording() {
    if (!recording) {
      setIsRecording(false); // Đảm bảo reset trạng thái nếu không có recording
      return;
    }

    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        setIsLoading(true);
        const text = await transcribeAudio(uri);
        
        if (text) {
          await processUserMessage(text);
        }
      }
    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Có lỗi xảy ra khi xử lý file ghi âm');
      setIsRecording(false);
    } finally {
      setIsLoading(false);
    }
  }

  async function transcribeAudio(uri: string): Promise<string | null> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: 'audio.m4a',
        type: 'audio/m4a',
      } as any);
      formData.append('apiKey', useAPIKeyStore.getState().apiKey);

      console.log("Start transcribing audio...");
      console.log("formData", formData);
      const response = await fetch('/api/chat/transcribe', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Transcription API error: ${response.status}`);
      }
      
      const { text } = await response.json();
      return text || null;
    } catch (error) {
      console.error('Transcription error:', error);
      return null;
    }
  }

  async function processUserMessage(text: string) {
    // Thêm tin nhắn của user
    const userMessage = { id: Date.now(), text, isUser: true };
    
    // Cập nhật UI với tin nhắn người dùng
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      // Lấy tất cả tin nhắn bao gồm tin nhắn mới
      const allMessages = [...messages, userMessage];
      
      // Chuyển đổi sang định dạng API
      const messageHistory = allMessages.map(msg => ({
        role: msg.isUser ? "user" : "assistant",
        content: msg.text
      })) as ChatMessage[];
      
      // Gọi API để lấy phản hồi
      const responseData = await fetchChatResponse(messageHistory);
      
      // Thêm phản hồi vào danh sách tin nhắn
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: responseData.content,
        isUser: false
      }]);
    } catch (error) {
      // Xử lý lỗi
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.",
        isUser: false
      }]);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchChatResponse(messageHistory: ChatMessage[]) {
    const response = await fetch('/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        messages: messageHistory,
        apiKey: useAPIKeyStore.getState().apiKey
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status}`);
    }
    
    return await response.json();
  }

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
            
            const originalWarn = console.warn;
            console.warn = function filterWarning(...args) {
              if (
                typeof args[0] === 'string' &&
                !args[0].includes('THREE.PropertyBinding') &&
                !args[0].includes('material.dispersion')
              ) {
                originalWarn.apply(console, args);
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
            paddingBottom: isRecording ? 60 : 20 // Thêm padding bottom lớn hơn khi đang ghi âm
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
              </View>
            </View>
          ))}
          
          {/* Thêm một View trống ở cuối để tạo thêm không gian */}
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
                onPressOut={stopRecording}
                className={`w-12 h-12 ${isRecording ? 'bg-red-500' : 'bg-blue-500'} rounded-full items-center justify-center`}
                disabled={isLoading}
                activeOpacity={0.7} // Giảm độ mờ khi nhấn để thấy rõ hơn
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
            className={`w-10 h-10 ${isLoading ? 'bg-gray-400' : 'bg-blue-500'} rounded-full items-center justify-center`}
            disabled={isLoading || (!showTextInput && !inputMessage)}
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
