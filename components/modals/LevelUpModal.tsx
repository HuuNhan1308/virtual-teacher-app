import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LevelUpModalProps {
  visible: boolean;
  onClose: () => void;
  nextLevel: string;
  feedback?: string;
  isLevelUp: boolean;
}

export default function LevelUpModal({
  visible,
  onClose,
  nextLevel,
  feedback,
  isLevelUp
}: LevelUpModalProps) {

    console.log("isLevelUp", isLevelUp);
    
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      {isLevelUp ? (
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl p-6 m-6 w-5/6 max-w-md">
            <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-slate-800">Level Up!</Text>
            <TouchableOpacity onPress={onClose} className="p-2">
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <View className="items-center mb-4">
            <View className="w-20 h-20 bg-indigo-100 rounded-full items-center justify-center mb-3">
              <Ionicons name="trophy" size={40} color="#4F46E5" />
            </View>
            <Text className="text-2xl font-bold text-indigo-600 mb-2">
              Congratulations!
            </Text>
            <Text className="text-lg text-center text-slate-700 mb-1">
              You have leveled up to
            </Text>
            <Text className="text-2xl font-bold text-indigo-700">
              {nextLevel}
            </Text>
            <Text className="text-lg text-center text-slate-700 mb-1">
                Please close the app and reopen to see the new level.
            </Text>
          </View>
          
          <TouchableOpacity 
            onPress={onClose}
            className="bg-indigo-600 rounded-full py-3 mt-2"
          >
            <Text className="text-white text-center font-medium">
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      ) : (
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl p-6 m-6 w-5/6 max-w-md">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-slate-800">Keep Going!</Text>
              <TouchableOpacity onPress={onClose} className="p-2">
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View className="items-center mb-4">
              <View className="w-20 h-20 bg-orange-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="fitness" size={40} color="#F97316" />
              </View>
              <Text className="text-2xl font-bold text-orange-600 mb-2">
                Unfortunately, you did not level up but you can do better!  
              </Text>
              <Text className="text-lg text-center text-slate-700 mb-1">
                Keep practicing to reach the next level!
              </Text>
            </View>
            
            <TouchableOpacity 
              onPress={onClose}
              className="bg-orange-600 rounded-full py-3 mt-2"
            >
              <Text className="text-white text-center font-medium">
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );
} 