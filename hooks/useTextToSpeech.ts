import { useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";
import useLocalUserStore from "@/store/LocalUserStore";
import { textToSpeech, getTextToSpeechUrls } from "@/services/chatServices";
import { LipsyncData } from "@/types/lipsync";
import { Message, AudioSegment, AudioProcessingResult } from "@/types/ChatMessage.model";

/**
 * Hook for handling text-to-speech functionality with lipsync support
 * Includes sentence segmentation for more natural playback
 */
export default function useTextToSpeech() {
  // Audio playback states
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Ref để theo dõi và cập nhật message hiện tại
  const currentMessage = useRef<Message | null>(null);

  /**
   * Resets the playback state completely
   */
  const resetPlaybackState = () => {
    // Reset audio playback states
    setCurrentPlayingId(null);
    setIsPlaying(false);
    currentMessage.current = null;
  };

  /**
   * Generates audio and lipsync data for a text string
   */
  async function generateAudio(text: string, name: string): Promise<{ 
    parts: AudioProcessingResult[];
    totalParts: number
  }> {
    const { account } = useLocalUserStore.getState();
    const voice = account.profile?.virtualTeacher?.code || "alloy";

    // Get audio and lipsync URLs from service
    const response = await textToSpeech(text, voice, name);
    
    return {
      parts: response.parts,
      totalParts: response.totalParts,
    };
  }

  /**
   * Stops any active playback and resets playback state
   */
  async function stopPlayback() {
    resetPlaybackState();
  }

  /**
   * Plays audio for a message, reusing existing segments if available
   * Otherwise generates new segments and stores them in the message
   */
  async function playMessageAudio(message: Message) {
    try {
      // If this message is currently playing, stop it
      if (currentPlayingId === message.id) {
        await stopPlayback();
        return;
      }

      // If another message is currently playing, stop it first
      if (currentPlayingId !== null) {
        await stopPlayback();
      }

      // Update current playing message ID
      setCurrentPlayingId(message.id);
      currentMessage.current = message;

      // Kiểm tra nếu message đã có sẵn audio segments
      if (message.audioSegmentsLoaded) {
        // Sử dụng các segments đã có sẵn
        console.log("Using existing audio segments for message:", message.id);

        // Fetch all generated audio and lipsync URLs
        const { audioUrls, lipSyncUrls } = await getTextToSpeechUrls(`${message.id}`);
        console.log("Fetched audio URLs:", audioUrls);
        console.log("Fetched lipsync URLs:", lipSyncUrls);
      } else {
        const { parts, totalParts } = await generateAudio(message.text, `${message.id}`);
        
        // Cập nhật audioSegments cho message
        if (currentMessage.current) {
          currentMessage.current.audioSegmentsLoaded = true;
        }
      }
    } catch (error) {
      console.error("Error playing message audio:", error);
      resetPlaybackState();
      setIsPlaying(false);
    }
  }


  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
  };
}
