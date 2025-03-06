import { useState } from 'react';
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

    try {
      await recording.stopAndUnloadAsync();
      setIsRecording(false);
      
      const uri = recording.getURI();
      if (!uri) {
        throw new Error('No recording URI available');
      }

      // Get API key
      const apiKey = useAPIKeyStore.getState().apiKey;

      // Create FormData
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: 'audio/m4a',
        name: 'recording.m4a'
      } as any);

      // Use service to transcribe
      let attempts = 3;
      let lastError;
      
      while (attempts > 0) {
        try {
          console.log(`Attempt ${4-attempts}: Transcribing audio...`);
          const result = await transcribeAudioService(formData, apiKey);
          console.log("Transcription successful:", result);
          return result.text || null;
        } catch (error) {
          lastError = error;
          attempts--;
          
          if (attempts > 0) {
            const delay = (4 - attempts) * 1000;
            console.log(`Retrying in ${delay/1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }
      
      throw lastError;
    } catch (error) {
      console.error('Failed to stop recording or transcribe:', error);
      return null;
    } finally {
      setRecording(null);
    }
  }

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
} 