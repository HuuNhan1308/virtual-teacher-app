import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';

interface InterestSelectionProps {
  onComplete: (hobbies: string) => void;
}

const InterestSelection: React.FC<InterestSelectionProps> = ({ onComplete }) => {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const MAX_SELECTIONS = 3;

  const interests = [
    { id: '1', emoji: '🎨', name: 'Art' },
    { id: '2', emoji: '🎵', name: 'Music' },
    { id: '3', emoji: '📚', name: 'Literature' },
    { id: '4', emoji: '🔬', name: 'Science' },
    { id: '5', emoji: '💻', name: 'Technology' },
    { id: '6', emoji: '🏃', name: 'Sports' },
    { id: '7', emoji: '🌍', name: 'Languages' },
    { id: '8', emoji: '🧮', name: 'Math' },
    { id: '9', emoji: '🎮', name: 'Gaming' },
    { id: '10', emoji: '🎬', name: 'Movies' },
    { id: '11', emoji: '📸', name: 'Photography' },
    { id: '12', emoji: '🍳', name: 'Cooking' },
    { id: '13', emoji: '✈️', name: 'Travel' },
    { id: '14', emoji: '🎭', name: 'Theater' },
    { id: '15', emoji: '🎪', name: 'Circus' },
    { id: '16', emoji: '🎯', name: 'Archery' }
  ];

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev => {
      if (prev.includes(id)) {
        // Nếu đã chọn rồi thì có thể bỏ chọn
        return prev.filter(i => i !== id);
      } else if (prev.length < MAX_SELECTIONS) {
        // Chỉ cho phép thêm mới nếu chưa đạt tới giới hạn
        return [...prev, id];
      }
      // Nếu đã đạt giới hạn, giữ nguyên danh sách đã chọn
      return prev;
    });
  };

  return (
    <View className="flex-1 items-center justify-start px-8 mt-20">
      <Text className="text-3xl font-JakartaBold text-center mb-2">
        What interests you?
      </Text>
      <Text className="text-center text-gray-400 mb-8">
        Select your interests to personalize your learning experience (max 3)
      </Text>
      
      <View className="h-[400px]">
        <FlatList
          data={interests}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ justifyContent: 'space-between', gap: 12, width: '100%' }}
          renderItem={({ item: interest }) => {
            const isSelected = selectedInterests.includes(interest.id);
            const isDisabled = !isSelected && selectedInterests.length >= MAX_SELECTIONS;
            
            return (
              <TouchableOpacity
                key={interest.id}
                className={`bg-white px-1 mt-1 rounded-xl border-2 ${isSelected ? 'border-blue-500' : 'border-gray-200'} flex-1 items-center 
                  ${isSelected ? 'bg-blue-50' : isDisabled ? 'opacity-30' : 'opacity-70'} w-[47%] mb-3`}
                onPress={() => toggleInterest(interest.id)}
                disabled={isDisabled}
              >
                <Text className="text-2xl mb-1">{interest.emoji}</Text>
                <Text className={`font-JakartaSemiBold text-base text-center ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                  {interest.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
      
      <View className="w-full px-8 absolute bottom-12">
          <TouchableOpacity 
            onPress={() => onComplete(selectedInterests.map(id => interests.find(i => i.id === id)?.name || '').join(', '))}
            className={`w-full py-4 rounded-xl ${selectedInterests.length > 0 ? 'bg-blue-500' : 'bg-gray-300'}`}
            disabled={selectedInterests.length === 0}
          >
            <Text className="text-white text-center font-JakartaBold text-lg">
            Continue
            </Text>
          </TouchableOpacity>
        </View>
    </View>
  );
};

export default InterestSelection;