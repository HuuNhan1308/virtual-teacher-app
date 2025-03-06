import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
import { textToSpeech } from '@/services/chatServices';

export default function useTextToSpeech() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [currentAudioFile, setCurrentAudioFile] = useState<string | null>(null);
  
  // Cleanup sound and file when component unmounts
  useEffect(() => {
    return () => {
      if (sound) {
        console.log('Unloading Sound');
        sound.unloadAsync();
      }
      if (currentAudioFile) {
        console.log('Cleaning up audio file');
        FileSystem.deleteAsync(currentAudioFile, { idempotent: true }).catch(console.error);
      }
    };
  }, [sound, currentAudioFile]);
  
  async function generateAndSaveAudio(text: string): Promise<string> {
    const { teacher } = useLocalUserStore.getState();
    const voice = teacher?.code || 'alloy';
    const apiKey = useAPIKeyStore.getState().apiKey;
    
    // Get ArrayBuffer from service
    const arrayBuffer = await textToSpeech(text, apiKey, voice);
    
    // Convert ArrayBuffer to Base64
    const uint8Array = new Uint8Array(arrayBuffer);
    let binary = '';
    uint8Array.forEach(byte => {
      binary += String.fromCharCode(byte);
    });
    const base64Data = btoa(binary);
    
    // Clean up previous file if exists
    if (currentAudioFile) {
      await FileSystem.deleteAsync(currentAudioFile, { idempotent: true });
    }
    
    // Save to temporary file
    const fileUri = FileSystem.documentDirectory + 'temp_audio.mp3';
    await FileSystem.writeAsStringAsync(fileUri, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Update current audio file reference
    setCurrentAudioFile(fileUri);
    
    return fileUri;
  }

  async function playAudioFile(fileUri: string): Promise<Audio.Sound> {
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: fileUri },
      { shouldPlay: true }
    );
    
    return newSound;
  }

  async function stopPlayback() {
    if (sound) {
      await sound.stopAsync();
      setCurrentPlayingId(null);
    }
  }

  async function cleanupAudioFile() {
    if (currentAudioFile) {
      try {
        await FileSystem.deleteAsync(currentAudioFile, { idempotent: true });
        setCurrentAudioFile(null);
      } catch (error) {
        console.error('Error cleaning up audio file:', error);
      }
    }
  }

  async function playMessageAudio(message: { id: number, text: string | null }) {
    try {
      // If this message is currently playing, stop it
      if (currentPlayingId === message.id) {
        await stopPlayback();
        return;
      }
      
      // Cleanup current sound if exists
      if (sound) {
        await sound.unloadAsync();
      }
      
      // Update current playing message ID
      setCurrentPlayingId(message.id);
      
      // Generate audio and save to file
      const fileUri = await generateAndSaveAudio(message.text || "");
      
      // Play the audio
      const newSound = await playAudioFile(fileUri);
      
      // Save sound reference
      setSound(newSound);
      
      // Handle playback completion
      newSound.setOnPlaybackStatusUpdate(async (status) => {
        if ('isLoaded' in status && status.isLoaded && status.didJustFinish) {
          setCurrentPlayingId(null);
          // Cleanup the audio file after playback is complete
          await cleanupAudioFile();
        }
      });
    } catch (error) {
      console.error('Error playing message audio:', error);
      setCurrentPlayingId(null);
      await cleanupAudioFile();
    }
  }
  
  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
  };
} 