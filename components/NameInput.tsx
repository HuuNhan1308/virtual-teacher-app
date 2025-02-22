import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';

interface NameInputProps {
  onNameSubmit: (name: string) => void;
}

const NameInput: React.FC<NameInputProps> = ({ onNameSubmit }) => {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onNameSubmit(name);
    }
  };

  return (
    <View className="flex-1 items-center justify-between px-8 mt-20">
      <View className="w-full items-center">
        <Text className="text-3xl font-JakartaBold text-center mb-2">
          What's your name?
        </Text>
        <Text className="text-center text-gray-400 mb-8">
          Let your AI teacher know how to address you
        </Text>
        
        <View className="w-full px-8">
          <TextInput
            className="w-full bg-gray-50 px-4 py-3 rounded-xl border-2 border-gray-100 text-lg"
            placeholder="Enter your name"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View className="w-full px-8 mb-12">
        <TouchableOpacity 
          onPress={handleSubmit}
          className={`py-4 rounded-xl ${name.trim() ? 'bg-blue-500' : 'bg-gray-300'}`}
          disabled={!name.trim()}
        >
          <Text className="text-white text-center font-JakartaBold text-lg">
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default NameInput; 