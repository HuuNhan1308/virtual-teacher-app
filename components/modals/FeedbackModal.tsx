import React from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FeedbackModalProps {
  visible: boolean;
  onClose: () => void;
  feedback: {
    ratingPoint: number;
    feedbackText: string;
  } | null;
  feedbackLoading: boolean;
}

export default function FeedbackModal({
  visible,
  onClose,
  feedback,
  feedbackLoading
}: FeedbackModalProps) {
  
  // Get star rating based on rating point
  const renderRatingStars = (rating: number) => {
    const stars = [];
    const maxRating = 5;
    
    for (let i = 1; i <= maxRating; i++) {
      stars.push(
        <Ionicons 
          key={i}
          name={i <= rating ? "star" : "star-outline"} 
          size={24} 
          color={i <= rating ? "#FBBF24" : "#D1D5DB"} 
        />
      );
    }
    
    return (
      <View className="flex-row justify-center my-3">
        {stars}
      </View>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl p-6 pb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-slate-800">Teacher's Feedback</Text>
            <TouchableOpacity onPress={onClose} className="p-2">
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          {feedbackLoading ? (
            <View className="items-center justify-center py-8">
              <ActivityIndicator size="large" color="#4F46E5" />
              <Text className="text-sm text-slate-500 mt-4">
                {feedback ? "Updating feedback..." : "Generating feedback..."}
              </Text>
            </View>
          ) : feedback ? (
            <View>
              {renderRatingStars(feedback.ratingPoint)}
              
              <ScrollView style={{ maxHeight: 300 }} className="bg-slate-50 p-4 rounded-xl mb-4">
                <Text className="text-slate-800 leading-5">
                  {feedback.feedbackText}
                </Text>
              </ScrollView>
              
              <TouchableOpacity 
                onPress={onClose}
                className="bg-indigo-600 rounded-full py-3"
              >
                <Text className="text-white text-center font-medium">
                  Got it
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="items-center justify-center py-8">
              <Text className="text-sm text-slate-500">
                No feedback available yet.
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
} 