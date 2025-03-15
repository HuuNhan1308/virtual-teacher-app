import { useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";
import useLocalUserStore from "@/store/LocalUserStore";
import { textToSpeech } from "@/services/chatServices";
import { LipsyncData } from "@/types/lipsync";

export default function useTextToSpeech() {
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
  const [audioQueue, setAudioQueue] = useState<
    Array<{ audioUrl: string; lipsyncData: LipsyncData }>
  >([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const currentSegmentIndex = useRef(0);
  const segmentsData = useRef<
    Array<{ audioUrl: string; lipsyncData: LipsyncData } | null>
  >([]);

  // Cleanup sound when component unmounts
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  // Effect to handle playing audio segments in sequence
  useEffect(() => {
    const playNextSegment = async () => {
      if (!isPlaying && audioQueue.length > 0) {
        setIsPlaying(true);
        const nextSegment = audioQueue[0];
        setAudioQueue((prev) => prev.slice(1));

        // Set lipsync data for current segment
        setLipsyncData(nextSegment.lipsyncData);

        // Play the audio
        if (sound) {
          await sound.unloadAsync();
        }

        const newSound = await playAudioFile(nextSegment.audioUrl);
        setSound(newSound);
        await newSound.playAsync();
      }
    };

    playNextSegment();
  }, [audioQueue, isPlaying]);

  async function generateAudio(
    text: string
  ): Promise<{ audioUrl: string; lipsyncUrl: string }> {
    const { account } = useLocalUserStore.getState();
    const voice = account.profile?.virtualTeacher?.code || "alloy";

    // Get audio and lipsync URLs from service
    const response = await textToSpeech(text, voice);
    console.log("Text to speech response:", response);

    return {
      audioUrl: response.audioUrl,
      lipsyncUrl: response.lipSyncUrl,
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
          currentTime: positionMillis / 1000, // Convert to seconds
        });

        // When segment finishes playing
        if (didJustFinish) {
          setIsPlaying(false);

          // If queue is empty and no more segments are being processed
          if (
            audioQueue.length === 0 &&
            currentSegmentIndex.current >= segmentsData.current.length
          ) {
            setCurrentPlayingId(null);
            setLipsyncData(null);
          }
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
      setAudioQueue([]);
      setIsPlaying(false);
      currentSegmentIndex.current = 0;
      segmentsData.current = [];
    }
  }

  async function playMessageAudio(message: {
    id: number;
    text: string | null;
  }) {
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
        setAudioQueue([]);
      }

      // Update current playing message ID
      setCurrentPlayingId(message.id);

      // Split the message by sentence delimiters
      const text = message.text || "";
      const sentences = text
        .split(/(?<=[.@!])\s+/)
        .filter((sentence) => sentence.trim().length > 0);

      if (sentences.length === 0) {
        return;
      }

      // Reset segment tracking
      currentSegmentIndex.current = 0;
      segmentsData.current = new Array(sentences.length).fill(null);

      // Process all sentences in parallel
      sentences.forEach(async (sentence, index) => {
        try {
          // Generate audio for this segment
          const { audioUrl, lipsyncUrl } = await generateAudio(sentence);

          // Fetch lipsync data
          const lipsyncResponse = await fetch(lipsyncUrl);
          const segmentLipsyncData = await lipsyncResponse.json();

          // Store the processed segment data
          segmentsData.current[index] = {
            audioUrl,
            lipsyncData: segmentLipsyncData,
          };

          // If this is the next segment to play, add it to the queue
          if (index === currentSegmentIndex.current) {
            setAudioQueue((prev) => [...prev, segmentsData.current[index]!]);
            currentSegmentIndex.current++;

            // Check if we can add more segments that are already processed
            let nextIndex = currentSegmentIndex.current;
            while (
              nextIndex < segmentsData.current.length &&
              segmentsData.current[nextIndex] !== null
            ) {
              setAudioQueue((prev) => [
                ...prev,
                segmentsData.current[nextIndex]!,
              ]);
              nextIndex++;
            }
            currentSegmentIndex.current = nextIndex;
          }
        } catch (error) {
          console.error(`Error processing segment ${index}:`, error);
          // Mark this segment as processed (with error)
          segmentsData.current[index] = null;

          // If this was the next segment to play, move to the next one
          if (index === currentSegmentIndex.current) {
            currentSegmentIndex.current++;
          }
        }
      });
    } catch (error) {
      console.error("Error playing message audio:", error);
      setCurrentPlayingId(null);
      setAudioStatus({ isPlaying: false, currentTime: 0 });
      setLipsyncData(null);
      setAudioQueue([]);
      setIsPlaying(false);
    }
  }

  return {
    currentPlayingId,
    playMessageAudio,
    stopPlayback,
    audioStatus,
    lipsyncData,
  };
}
