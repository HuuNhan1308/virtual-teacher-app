import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';

interface Goal {
  id: string;
  emoji: string;
  name: string;
}

interface GoalSelectionProps {
  onComplete: (goals: string) => void;
}

const GoalSelection: React.FC<GoalSelectionProps> = ({ onComplete }) => {
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await fetch("/api/setup/goal", {
        method: "GET",
      });
      const data = await response.json();
      
      // Transform the data to include IDs and separate emoji
      const transformedGoals = data.map((item: string, index: number) => {
        const [name, emoji] = item.split("//");
        return {
          id: (index + 1).toString(),
          name: name.trim(),
          emoji: emoji.trim()
        };
      });
      
      setGoals(transformedGoals);
    } catch (error) {
      console.error("Error fetching goals:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectGoal = (id: string) => {
    setSelectedGoal(id);
    const selectedGoalName = goals.find(g => g.id === id)?.name || '';
    onComplete(selectedGoalName);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#0286FF" />
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-start px-8 mt-20">
      <Text className="text-3xl font-JakartaBold text-center mb-2">
        What is your main goal?
      </Text>
      <Text className="text-center text-gray-400 mb-8">
        Select your primary learning goal
      </Text>
      
      <View className="h-[80%]">
        <FlatList
          data={goals}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ justifyContent: 'space-between', gap: 12, width: '100%' }}
          renderItem={({ item: goal }) => {
            const isSelected = selectedGoal === goal.id;
            
            return (
              <TouchableOpacity
                key={goal.id}
                className={`bg-white px-4 py-3 mt-1 rounded-xl border-2 ${isSelected ? 'border-blue-500' : 'border-gray-200'} flex-1 items-center justify-center
                  ${isSelected ? 'bg-blue-50' : 'opacity-70'} w-[47%] mb-3`}
                onPress={() => selectGoal(goal.id)}
              >
                <Text className="text-3xl mb-2">{goal.emoji}</Text>
                <Text className={`font-JakartaSemiBold text-base text-center ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                  {goal.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </View>
  );
};

export default GoalSelection; 