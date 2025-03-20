import { useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";
import useLocalUserStore from "@/store/LocalUserStore";
import { textToSpeech } from "@/services/chatServices";
import { LipsyncData } from "@/types/lipsync";
import { Message, AudioSegment } from "@/types/ChatMessage.model";

/**
 * Hook for handling text-to-speech functionality with lipsync support
 * Includes sentence segmentation for more natural playback
 */
export default function useTextToSpeech() {
  // Audio playback states
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [audioStatus, setAudioStatus] = useState<{
    isPlaying: boolean;
    currentTime: number;
  }>({
    isPlaying: false,
    currentTime: 0,
  });
  const [lipsyncData, setLipsyncData] = useState<LipsyncData | null>(null);
  
  // Queue management
  const [audioQueue, setAudioQueue] = useState<Array<{ 
    audioUrl: string; 
    lipsyncData: LipsyncData 
  }>>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Segment tracking with refs to avoid re-renders
  const currentSegmentIndex = useRef(0);
  const segmentsData = useRef<Array<{ 
    audioUrl: string; 
    lipsyncData: LipsyncData 
  } | null>>([]);
  const totalSegments = useRef(0);
  const completedSegments = useRef(0);
  
  // Ref để theo dõi và cập nhật message hiện tại
  const currentMessage = useRef<Message | null>(null);
  
  // Lock to prevent concurrent operations
  const isLocked = useRef(false);

  // Cleanup sound when component unmounts
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  // Handle playing audio segments in sequence
  useEffect(() => {
    const playNextSegment = async () => {
      if (!isPlaying && audioQueue.length > 0) {
        try {
          setIsPlaying(true);
          const nextSegment = audioQueue[0];
          setAudioQueue((prev) => prev.slice(1));

          // Set lipsync data for current segment
          setLipsyncData(nextSegment.lipsyncData);

          // Unload previous sound if exists
          if (sound) {
            await sound.unloadAsync();
          }

          // Create and play new sound
          const newSound = await playAudioFile(nextSegment.audioUrl);
          setSound(newSound);
          await newSound.playAsync();
        } catch (error) {
          console.error("Error playing audio segment:", error);
          setIsPlaying(false);
          completedSegments.current += 1;
          
          // If this is a critical error and no more segments can be played
          if (audioQueue.length === 0) {
            // Reset playback state to allow starting fresh
            resetPlaybackState();
          }
        }
      }
    };

    playNextSegment();
  }, [audioQueue, isPlaying]);

  // Check if all segments are completed to reset playback state
  useEffect(() => {
    if (completedSegments.current > 0 && 
        completedSegments.current >= totalSegments.current && 
        audioQueue.length === 0 && 
        !isPlaying) {
      // All segments completed and no segments are currently playing
      resetPlaybackState();
    }
  }, [isPlaying, audioQueue.length]);

  /**
   * Resets the playback state completely
   */
  const resetPlaybackState = () => {
    // Reset audio playback states
    setCurrentPlayingId(null);
    setLipsyncData(null);
    setAudioStatus({ isPlaying: false, currentTime: 0 });
    
    // Reset queue
    setAudioQueue([]);
    setIsPlaying(false);
    
    // Reset segment tracking
    currentSegmentIndex.current = 0;
    completedSegments.current = 0;
    totalSegments.current = 0;
    segmentsData.current = [];
    
    // Reset message tracking
    currentMessage.current = null;
  };

  /**
   * Generates audio and lipsync data for a text string
   */
  async function generateAudio(text: string): Promise<{ 
    audioUrl: string; 
    lipsyncUrl: string 
  }> {
    const { account } = useLocalUserStore.getState();
    const voice = account.profile?.virtualTeacher?.code || "alloy";

    // Get audio and lipsync URLs from service
    const response = await textToSpeech(text, voice);
    
    return {
      audioUrl: response.audioUrl,
      lipsyncUrl: response.lipSyncUrl,
    };
  }

  /**
   * Fetches lipsync data from a URL
   */
  async function fetchLipsyncData(lipsyncUrl: string): Promise<LipsyncData> {
    try {
      const response = await fetch(lipsyncUrl);
      return await response.json();
    } catch (error) {
      console.error("Error fetching lipsync data:", error);
      throw error;
    }
  }

  /**
   * Creates an audio sound object and sets up its status tracking
   */
  async function playAudioFile(audioUrl: string): Promise<Audio.Sound> {
    // Giá trị hợp lý: 200ms là sự cân bằng giữa hiệu suất và độ mượt của lipsync
    // Thấp hơn (100ms): lipsync mượt hơn nhưng ảnh hưởng FPS
    // Cao hơn (300-500ms): FPS cao hơn nhưng lipsync giật
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: audioUrl },
      { shouldPlay: true, progressUpdateIntervalMillis: 200 }
    );

    // Sử dụng throttled updates
    let lastUpdateTime = 0;
    const THROTTLE_INTERVAL = 150; // 150ms throttle để giảm áp lực cho renderer

    // Set up status update handler
    newSound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded) {
        const isPlaying = status.isPlaying;
        const positionMillis = status.positionMillis;
        const didJustFinish = status.didJustFinish;
        const currentTime = Date.now();

        // Chỉ cập nhật UI khi vượt qua thời gian throttle hoặc khi kết thúc audio
        if (didJustFinish || currentTime - lastUpdateTime > THROTTLE_INTERVAL) {
          lastUpdateTime = currentTime;
          
          setAudioStatus({
            isPlaying: isPlaying,
            currentTime: positionMillis / 1000, // Convert to seconds
          });
        }

        // When segment finishes playing
        if (didJustFinish) {
          // Reset lipsync data trước khi segment kết thúc
          setLipsyncData(null);
          
          // Increment completed segments counter
          completedSegments.current += 1;
          setIsPlaying(false);
          
          // Đảm bảo viseme được reset ngay khi audio kết thúc
          setTimeout(() => {
            if (!isPlaying) {
              setAudioStatus(prev => ({
                ...prev,
                isPlaying: false, 
                currentTime: 0
              }));
            }
          }, 50);
        }
      }
    });

    return newSound;
  }

  /**
   * Stops any active playback and resets playback state
   */
  async function stopPlayback() {
    try {
      // Unload sound if exists
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
      }
      
      // Reset all playback states
      resetPlaybackState();
    } catch (error) {
      console.error("Error stopping playback:", error);
      // Even if there's an error, still reset states
      resetPlaybackState();
      setAudioQueue([]);
      setIsPlaying(false);
    }
  }

  /**
   * Plays audio for a message, reusing existing segments if available
   * Otherwise generates new segments and stores them in the message
   */
  async function playMessageAudio(message: Message) {
    // Prevent concurrent calls
    if (isLocked.current) {
      console.log("Playback operation in progress, please wait...");
      return;
    }
    
    try {
      isLocked.current = true;
      
      // If this message is currently playing, stop it
      if (currentPlayingId === message.id) {
        await stopPlayback();
        isLocked.current = false;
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
      if (message.audioSegmentsLoaded && message.audioSegments && message.audioSegments.length > 0) {
        // Sử dụng các segments đã có sẵn
        console.log("Using existing audio segments for message:", message.id);
        
        // Khởi tạo segment tracking
        const segments = message.audioSegments;
        currentSegmentIndex.current = 0;
        totalSegments.current = segments.length;
        completedSegments.current = 0;
        
        // Khởi tạo dữ liệu segments và fetch lipsync data khi cần
        segmentsData.current = await Promise.all(
          segments.map(async (segment) => {
            try {
              // Luôn fetch lipsync data từ URL
              const lipsyncData = await fetchLipsyncData(segment.lipsyncUrl);
              return {
                audioUrl: segment.audioUrl,
                lipsyncData: lipsyncData
              };
            } catch (error) {
              console.error("Error fetching lipsync data:", error);
              return null;
            }
          })
        );
        
        // Thêm tất cả segments vào queue
        const validSegments = segmentsData.current.filter(
          (segment): segment is { audioUrl: string; lipsyncData: LipsyncData } => 
            segment !== null
        );
        setAudioQueue(validSegments);
      } else {
        // Phân tách văn bản thành các câu
        const text = message.text || "";
        const sentences = text
          .split(/(?<=[.@!])\s+/)
          .filter((sentence) => sentence.trim().length > 0);

        if (sentences.length === 0) {
          setCurrentPlayingId(null);
          isLocked.current = false;
          return;
        }

        // Khởi tạo segment tracking
        currentSegmentIndex.current = 0;
        segmentsData.current = new Array(sentences.length).fill(null);
        completedSegments.current = 0;
        totalSegments.current = sentences.length;

        // Khởi tạo audioSegments cho message
        const newAudioSegments: AudioSegment[] = new Array(sentences.length).fill(null);
        
        // Xử lý từng segment và lưu vào message
        await Promise.all(sentences.map(async (sentence, index) => {
          try {
            // Tạo audio cho segment này
            const { audioUrl, lipsyncUrl } = await generateAudio(sentence);
            
            // Lưu thông tin segment vào message (chỉ lưu URL, không lưu data)
            newAudioSegments[index] = {
              text: sentence,
              audioUrl,
              lipsyncUrl
            };
            
            // Fetch lipsync data để sử dụng ngay lập tức
            const lipsyncData = await fetchLipsyncData(lipsyncUrl);
            
            // Lưu vào segmentsData để phát
            segmentsData.current[index] = {
              audioUrl,
              lipsyncData
            };
            
            // Nếu đây là segment tiếp theo cần phát, thêm vào queue
            if (index === currentSegmentIndex.current) {
              setAudioQueue(prev => [...prev, segmentsData.current[index]!]);
              currentSegmentIndex.current++;
              
              // Kiểm tra xem có thể thêm các segment đã xử lý khác vào queue không
              enqueueProcessedSegments();
            }
          } catch (error) {
            console.error(`Error processing segment ${index}:`, error);
            segmentsData.current[index] = null;
            completedSegments.current += 1;
            
            if (index === currentSegmentIndex.current) {
              currentSegmentIndex.current++;
              enqueueProcessedSegments();
            }
          }
        }));
        
        // Cập nhật audioSegments cho message
        if (currentMessage.current) {
          currentMessage.current.audioSegments = newAudioSegments;
          currentMessage.current.audioSegmentsLoaded = true;
        }
      }
    } catch (error) {
      console.error("Error playing message audio:", error);
      resetPlaybackState();
      setAudioQueue([]);
      setIsPlaying(false);
    } finally {
      // Always unlock when done
      isLocked.current = false;
    }
  }

  /**
   * Enqueues any already processed segments
   */
  const enqueueProcessedSegments = () => {
    let nextIndex = currentSegmentIndex.current;
    while (
      nextIndex < segmentsData.current.length &&
      segmentsData.current[nextIndex] !== null
    ) {
      const segment = segmentsData.current[nextIndex];
      if (segment) {
        setAudioQueue((prev) => [...prev, segment]);
      }
      nextIndex++;
    }
    currentSegmentIndex.current = nextIndex;
  };

  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
    audioStatus,
    lipsyncData,
  };
}
