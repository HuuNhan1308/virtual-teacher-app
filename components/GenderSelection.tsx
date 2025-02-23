import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import useLocalUserStore from '@/store/LocalUserStore';
interface GenderSelectionProps {
  onSelectGender: (isMale: boolean) => void;
}

const GenderSelection: React.FC<GenderSelectionProps> = ({ onSelectGender }) => {
  return (
    <View className="flex-1 items-center justify-start px-8 mt-20">
      <Text className="text-3xl font-JakartaBold text-center mb-2">
        Choose Your Gender
      </Text>
      <Text className="text-center text-gray-400 mb-8">
        Help us personalize your experience
      </Text>
      
      <View className="flex-col gap-4 w-full px-8 pt-8">
        <TouchableOpacity 
          className="bg-blue-50 px-4 py-4 rounded-xl border-2 border-blue-100 w-full"
          onPress={() => onSelectGender(true)}
        >
          <Text className="text-blue-500 font-JakartaSemiBold text-lg flex-row items-center">
            👨  Male
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-pink-50 px-4 py-4 rounded-xl border-2 border-pink-100 w-full"
          onPress={() => onSelectGender(false)}
        >
          <Text className="text-pink-500 font-JakartaSemiBold text-lg flex-row items-center">
            👩  Female
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-gray-50 px-4 py-4 rounded-xl border-2 border-gray-100 w-full"
          onPress={() => onSelectGender(false)}
        >
          <Text className="text-gray-500 font-JakartaSemiBold text-lg flex-row items-center">
            🤔  Prefer not to say
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default GenderSelection; 