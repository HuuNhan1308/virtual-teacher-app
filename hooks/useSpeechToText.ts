import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import useAPIKeyStore from '@/store/APIKeyStore';
import { transcribeAudio as transcribeAudioService } from '@/services/chatServices';

export default function useSpeechToText() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  async function startRecording() {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  }

  async function stopRecording(): Promise<string | null> {
    if (!recording) {
      return null;
    }

    let audioUri: string | null = null;

    try {
      await recording.stopAndUnloadAsync();
      setIsRecording(false);
      
      audioUri = recording.getURI();
      if (!audioUri) {
        throw new Error('No recording URI available');
      }

      console.log("Recording URI:", audioUri);

      // Get API key
      const apiKey = useAPIKeyStore.getState().apiKey;

      // Transcribe audio
      console.log("Transcribing audio...");
      const result = await transcribeAudioService(audioUri, apiKey);
      console.log("Transcription successful:", result);
      return result.text || null;
    } catch (error) {
      console.error('Failed to stop recording or transcribe:', error);
      return null;
    } finally {
      setRecording(null);
      // Clean up the audio file
      if (audioUri) {
        try {
          await FileSystem.deleteAsync(audioUri, { idempotent: true });
          console.log("Cleaned up audio file:", audioUri);
        } catch (error) {
          console.error('Failed to clean up audio file:', error);
        }
      }
    }
  }

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
} 