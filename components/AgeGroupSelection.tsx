import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface AgeGroupSelectionProps {
  onSelectAgeGroup: (ageGroup: string) => void;
}

const AgeGroupSelection: React.FC<AgeGroupSelectionProps> = ({ onSelectAgeGroup }) => {
  return (
    <View className="flex-1 items-center justify-start px-8 mt-20">
      <Text className="text-3xl font-JakartaBold text-center mb-2">
        How young are you?
      </Text>
      <Text className="text-center text-gray-400 mb-8">
        This helps us provide relevant content for you
      </Text>
      
      <View className="flex-col gap-4 w-full px-8 pt-8">
        <TouchableOpacity 
          className="bg-purple-50 px-4 py-2 rounded-xl border-2 border-purple-100 w-full"
          onPress={() => onSelectAgeGroup('Under 18')}
        >
          <Text className="text-purple-500 font-JakartaSemiBold text-lg flex-row items-center">
            👶  Under 18
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-blue-50 px-4 py-2 rounded-xl border-2 border-blue-100 w-full"
          onPress={() => onSelectAgeGroup('18-24')}
        >
          <Text className="text-blue-500 font-JakartaSemiBold text-lg flex-row items-center">
            🎓  18-24
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-green-50 px-4 py-2 rounded-xl border-2 border-green-100 w-full"
          onPress={() => onSelectAgeGroup('25-34')}
        >
          <Text className="text-green-500 font-JakartaSemiBold text-lg flex-row items-center">
            💼  25-34
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-orange-50 px-4 py-2 rounded-xl border-2 border-orange-100 w-full"
          onPress={() => onSelectAgeGroup('35+')}
        >
          <Text className="text-orange-500 font-JakartaSemiBold text-lg flex-row items-center">
            👨‍👩‍👧‍👦  35+
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-gray-50 px-4 py-2 rounded-xl border-2 border-gray-100 w-full"
          onPress={() => onSelectAgeGroup('Prefer not to say')}
        >
          <Text className="text-gray-500 font-JakartaSemiBold text-lg flex-row items-center">
            🤐  Prefer not to say
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default AgeGroupSelection; 