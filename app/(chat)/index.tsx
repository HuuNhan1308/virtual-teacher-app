import { Canvas } from "@react-three/fiber/native";
import React, { Suspense, useState } from "react";
import { SafeAreaView, Text, View, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import GirlFriend from "@/components/GirlFriend";
import { Environment, OrbitControls } from "@react-three/drei/native";
import { Ionicons } from '@expo/vector-icons';
import { sendChatMessage } from "@/services/chatServices";
import { ApiResponse } from "@/types";
import useLocalUserStore from "@/store/LocalUserStore";

interface Message {
  id: number;
  text: string;
  isUser: boolean;
}

export default function Chat() {
  const { fullname, isMale, age, level, hobbies } = useLocalUserStore();
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: `Hi ${fullname}, I'm your virtual teacher, how can I help you today?`, isUser: false },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!inputMessage.trim()) return;
    
    // Thêm tin nhắn của user
    const userMessage = inputMessage;
    setMessages(prev => [...prev, {
      id: Date.now(),
      text: userMessage,
      isUser: true
    }]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Convert messages history to API format
      const messageHistory = messages.map(msg => ({
        role: msg.isUser ? "user" : "assistant",
        content: msg.text
      }));

      // Add current message
      messageHistory.push({ role: "user", content: userMessage });

      console.log("messageHistory", messageHistory);
      
      const response: ApiResponse = await sendChatMessage(messageHistory);
      
      // Add response from API
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: response.data.content,
        isUser: false
      }]);
    } catch (error) {
      // Thêm tin nhắn lỗi
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.",
        isUser: false
      }]);
    } finally {
      setIsLoading(false);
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
        <ScrollView className="flex-1 p-4">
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
        </ScrollView>

        {/* Input Area */}
        <View className="flex-row items-center p-4 border-t border-gray-200">
          <TextInput
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 mr-2"
            placeholder="Nhập tin nhắn..."
            value={inputMessage}
            onChangeText={setInputMessage}
            multiline
            editable={!isLoading}
          />
          <TouchableOpacity 
            onPress={handleSend}
            className={`w-10 h-10 ${isLoading ? 'bg-gray-400' : 'bg-blue-500'} rounded-full items-center justify-center`}
            disabled={isLoading}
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
