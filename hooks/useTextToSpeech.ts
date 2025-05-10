import { useState, useEffect, useRef } from "react";
import useLocalUserStore from "@/store/LocalUserStore";
import { textToSpeech, getTextToSpeechUrls } from "@/services/chatServices";
import { Message, AudioProcessingResult } from "@/types";
import { getAudioAndLipSyncUrl } from "@/services/interactionServices";
import useSocket from "./useSocket";
import { backendConfig } from "@/config/config";

/**
 * Hook for handling text-to-speech functionality with lipsync support
 * Includes sentence segmentation for more natural playback
 */
export default function useTextToSpeech(conversationId: string) {
  // Audio playback states
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  
  // Ref để theo dõi và cập nhật message hiện tại
  const currentMessage = useRef<Message | null>(null);

  /**
   * Resets the playback state completely
   */
  const resetPlaybackState = () => {
    // Reset audio playback states
    setCurrentPlayingId(null);
    currentMessage.current = null;
  };

  /**
   * Plays audio for a message, reusing existing segments if available
   * Otherwise generates new segments and stores them in the message
   */
  async function playMessageAudio(message: Message) {
    try {
      const messageId = message.id || "";

      if(messageId === "") {
        console.error("Message ID is missing");
        return;
      }

      // If this message is currently playing, stop it
      if (currentPlayingId === messageId) {
        resetPlaybackState();
        return;
      }

      // If another message is currently playing, stop it first
      if (currentPlayingId !== null) {
        resetPlaybackState();
      }

      // Update current playing message ID
      setCurrentPlayingId(messageId);

      const isEntranceTest = conversationId.includes("ENTRANCE_TEST");
      // Get audio and lipsync URLs
      getAudioAndLipSyncUrl(messageId, conversationId, isEntranceTest ? message.message : undefined);

    } catch (error) {
      console.error("Error playing message audio:", error);
      resetPlaybackState();
    }
  }


  return {
    currentPlayingId,
    setCurrentPlayingId,
    playMessageAudio,
    resetPlaybackState,
  };
}
