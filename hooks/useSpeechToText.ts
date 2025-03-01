import { useState } from 'react';
import { Audio } from 'expo-av';
import useAPIKeyStore from '@/store/APIKeyStore';

export default function useSpeechToText() {
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  async function startRecording() {
    try {
      // Đặt trạng thái ghi âm trước khi bắt đầu ghi âm thực sự
      setIsRecording(true);
      
      // Xin quyền sử dụng microphone
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        setIsRecording(false); // Reset trạng thái nếu không được cấp quyền
        throw new Error('Microphone permission not granted');
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
      setIsRecording(false); // Reset trạng thái nếu có lỗi
      throw err;
    }
  }

  async function stopRecording(): Promise<string | null> {
    if (!recording) {
      setIsRecording(false);
      return null;
    }

    try {
      setIsRecording(false);
      setIsProcessing(true);
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        const text = await transcribeAudio(uri);
        return text;
      }
      return null;
    } catch (error) {
      console.error('Error processing audio:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }

  async function transcribeAudio(uri: string): Promise<string | null> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: 'audio.m4a',
        type: 'audio/m4a',
      } as any);
      formData.append('apiKey', useAPIKeyStore.getState().apiKey);

      console.log("Start transcribing audio...");
      
      let attempts = 3;
      let lastError;
      
      while (attempts > 0) {
        try {
          console.log(`Attempt ${4-attempts}: Sending transcription request...`);
          
          const response = await fetch(`/api/chat/transcribe`, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'multipart/form-data',
            },
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error(`Server responded with ${response.status}: ${await response.text()}`);
          }
          
          const result = await response.json();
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
      console.error('All transcription attempts failed:', error);
      return null;
    }
  }

  return {
    isRecording,
    isProcessing,
    startRecording,
    stopRecording
  };
} 