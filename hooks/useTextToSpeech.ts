import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import useLocalUserStore from '@/store/LocalUserStore';
import { textToSpeech } from '@/services/chatServices';
import { LipsyncData } from '@/types/lipsync';

export default function useTextToSpeech() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [audioStatus, setAudioStatus] = useState<{ isPlaying: boolean; currentTime: number }>({
    isPlaying: false,
    currentTime: 0
  });
  const [lipsyncData, setLipsyncData] = useState<LipsyncData | null>(null);
  
  // Cleanup sound when component unmounts
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);
  
  async function generateAudio(text: string): Promise<{ audioUrl: string, lipsyncUrl: string }> {
    const { account } = useLocalUserStore.getState();
    const voice = account.profile?.virtualTeacher?.code || 'alloy';
    
    // Get audio and lipsync URLs from service
    const response = await textToSpeech(text, voice);
    console.log('Text to speech response:', response);
    
    return {
      audioUrl: response.audioUrl,
      lipsyncUrl: response.lipSyncUrl
    };
  }

  async function playAudioFile(audioUrl: string): Promise<Audio.Sound> {
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: audioUrl },
      { shouldPlay: true, progressUpdateIntervalMillis: 100 }
    );

    // Set up status update handler
    newSound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded) {
        const isPlaying = status.isPlaying;
        const positionMillis = status.positionMillis;
        const didJustFinish = status.didJustFinish;

        setAudioStatus({
          isPlaying: isPlaying,
          currentTime: positionMillis / 1000 // Convert to seconds
        });

        // Reset currentPlayingId when playback finishes
        if (didJustFinish) {
          setCurrentPlayingId(null);
        }
      }
    });
    
    return newSound;
  }

  async function stopPlayback() {
    if (sound) {
      await sound.stopAsync();
      setCurrentPlayingId(null);
      setAudioStatus({ isPlaying: false, currentTime: 0 });
      setLipsyncData(null);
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
        setAudioStatus({ isPlaying: false, currentTime: 0 });
        setLipsyncData(null);
      }
      
      // Update current playing message ID
      setCurrentPlayingId(message.id);
      
      // Generate audio and get URLs
      const { audioUrl, lipsyncUrl } = await generateAudio(message.text || "");
      
      // Fetch lipsync data
      const lipsyncResponse = await fetch(lipsyncUrl);
      const newLipsyncData = await lipsyncResponse.json();
      setLipsyncData(newLipsyncData);
      
      // Play the audio
      const newSound = await playAudioFile(audioUrl);
      setSound(newSound);
      await newSound.playAsync();
    } catch (error) {
      console.error('Error playing message audio:', error);
      setCurrentPlayingId(null);
      setAudioStatus({ isPlaying: false, currentTime: 0 });
      setLipsyncData(null);
    }
  }

  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
    audioStatus,
    lipsyncData
  };
}