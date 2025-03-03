import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import useAPIKeyStore from '@/store/APIKeyStore';
import useLocalUserStore from '@/store/LocalUserStore';
export default function useTextToSpeech() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  
  // Cleanup sound when component unmounts
  useEffect(() => {
    return sound
      ? () => {
          console.log('Unloading Sound');
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);
  
  async function generateSpeech(text: string): Promise<Blob> {
    const { teacher } = useLocalUserStore.getState();
    const voice =  teacher?.code || 'alloy'; // Fallback to 'alloy' if no teacher voice is set
    
    // Gọi API để tạo file âm thanh từ văn bản
    const response = await fetch('/api/chat/textToSpeech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        apiKey: useAPIKeyStore.getState().apiKey,
        voice,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Text-to-speech API error: ${response.status}`);
    }
    
    return await response.blob();
  }

  async function saveAudioToFile(audioBlob: Blob): Promise<string> {
    // Lưu blob audio thành file tạm và trả về URI
    const fileUri = FileSystem.documentDirectory + 'temp_audio.mp3';
    
    // Chuyển đổi blob thành base64
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        if (!reader.result) {
          return reject(new Error('Failed to convert audio to base64'));
        }
        
        try {
          // Lấy dữ liệu base64 từ data URL
          const base64Data = (reader.result as string).split(',')[1];
          
          // Ghi file
          await FileSystem.writeAsStringAsync(fileUri, base64Data, {
            encoding: FileSystem.EncodingType.Base64,
          });
          
          resolve(fileUri);
        } catch (error) {
          reject(error);
        }
      };
    });
  }

  async function playAudioFile(fileUri: string): Promise<Audio.Sound> {
    // Tạo và phát file âm thanh
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: fileUri },
      { shouldPlay: true }
    );
    
    return newSound;
  }

  // Hàm mới để dừng việc phát âm thanh
  async function stopPlayback() {
    if (sound) {
      await sound.stopAsync();
      setCurrentPlayingId(null);
    }
  }

  async function playMessageAudio(message: { id: number, text: string | null }) {
    try {
      // Nếu message này đang phát, dừng nó lại
      if (currentPlayingId === message.id) {
        await stopPlayback();
        return;
      }
      
      // Dọn dẹp âm thanh hiện tại nếu có
      if (sound) {
        await sound.unloadAsync();
      }
      
      // Cập nhật ID tin nhắn đang phát
      setCurrentPlayingId(message.id);
      
      // Bước 1: Tạo file âm thanh từ văn bản
      const audioBlob = await generateSpeech(message.text || "");
      
      // Bước 2: Lưu thành file tạm
      const fileUri = await saveAudioToFile(audioBlob);
      
      // Bước 3: Phát âm thanh
      const newSound = await playAudioFile(fileUri);
      
      // Lưu reference đến âm thanh
      setSound(newSound);
      
      // Bước 4: Xử lý sự kiện khi phát xong
      newSound.setOnPlaybackStatusUpdate((status) => {
        if ('isLoaded' in status && status.isLoaded && status.didJustFinish) {
          setCurrentPlayingId(null);
        }
      });
    } catch (error) {
      console.error('Error playing message audio:', error);
      setCurrentPlayingId(null);
    }
  }
  
  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
  };
} 