import React from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HintModalProps {
  visible: boolean;
  onClose: () => void;
  currentHint: {
    hint: string;
    exampleResponse?: string;
  } | null;
  translatedHint: {
    hint: string;
    exampleResponse?: string;
  } | null;
  isTranslating: boolean;
  showTranslation: boolean;
  onTranslate: () => void;
  setShowTranslation: (show: boolean) => void;
}

export default function HintModal({
  visible,
  onClose,
  currentHint,
  translatedHint,
  isTranslating,
  showTranslation,
  onTranslate,
  setShowTranslation
}: HintModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-black/50 px-4">
        <View className="bg-white rounded-2xl p-6 max-w-sm w-full">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <Ionicons name="bulb" size={24} color="#FFA500" />
              <Text className="text-lg font-bold text-gray-800 ml-2">Hint</Text>
            </View>
            <TouchableOpacity onPress={onClose} className="p-1">
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {currentHint ? (
            <View>
              {/* Language Toggle Buttons */}
              <View className="flex-row mb-3">
                <TouchableOpacity 
                  onPress={() => setShowTranslation(false)}
                  className={`flex-1 py-2 px-3 rounded-l-lg ${!showTranslation ? 'bg-orange-500' : 'bg-gray-200'}`}
                >
                  <Text className={`text-center text-sm font-medium ${!showTranslation ? 'text-white' : 'text-gray-600'}`}>
                    English
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => {
                    if (!translatedHint) {
                      onTranslate();
                    } else {
                      setShowTranslation(true);
                    }
                  }}
                  className={`flex-1 py-2 px-3 rounded-r-lg ${showTranslation ? 'bg-orange-500' : 'bg-gray-200'}`}
                  disabled={isTranslating}
                >
                  <Text className={`text-center text-sm font-medium ${showTranslation ? 'text-white' : 'text-gray-600'}`}>
                    {isTranslating ? 'Translating...' : 'Tiếng Việt'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Content Display */}
              {showTranslation && translatedHint ? (
                // Vietnamese Translation
                <View>
                  <View className="bg-yellow-50 p-4 rounded-xl mb-3">
                    <Text className="text-gray-800 text-base leading-5">
                      {translatedHint.hint}
                    </Text>
                  </View>
                  
                  {translatedHint.exampleResponse && (
                    <View className="bg-blue-50 p-4 rounded-xl mb-4">
                      <Text className="text-sm font-medium text-blue-800 mb-1">Ví dụ câu trả lời:</Text>
                      <Text className="text-blue-700 text-sm">
                        "{translatedHint.exampleResponse}"
                      </Text>
                    </View>
                  )}
                </View>
              ) : (
                // English Original
                <View>
                  <View className="bg-yellow-50 p-4 rounded-xl mb-3">
                    <Text className="text-gray-800 text-base leading-5">
                      {currentHint.hint}
                    </Text>
                  </View>
                  
                  {currentHint.exampleResponse && (
                    <View className="bg-blue-50 p-4 rounded-xl mb-4">
                      <Text className="text-sm font-medium text-blue-800 mb-1">Example Response:</Text>
                      <Text className="text-blue-700 text-sm">
                        "{currentHint.exampleResponse}"
                      </Text>
                    </View>
                  )}
                </View>
              )}
              
              <TouchableOpacity 
                onPress={onClose}
                className="bg-orange-500 rounded-full py-3"
              >
                <Text className="text-white text-center font-medium">
                  Got it!
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="items-center justify-center py-8">
              <ActivityIndicator size="large" color="#FFA500" />
              <Text className="text-sm text-gray-500 mt-4">
                Getting hint...
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
} 