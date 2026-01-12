'use client';

import { useState, useRef, useEffect } from 'react';

interface LetterPlayerProps {
  letter: string;
  audioPath: string;
}

export default function LetterPlayer({ letter, audioPath }: LetterPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Cleanup and reset when component unmounts or audioPath changes
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setIsPlaying(false);
    };
  }, [audioPath]);

  const togglePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioPath);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onerror = () => {
        console.error(`Error loading audio: ${audioPath}`);
        setIsPlaying(false);
      };
    }

    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => {
        console.error("Playback error:", err);
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  return (
    <button
      onClick={togglePlay}
      className="mt-8 bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-4 shadow-xl transform transition-all hover:scale-110 active:scale-95 flex items-center justify-center gap-3 border-4 border-orange-200"
      aria-label={isPlaying ? `Stop sound for ${letter}` : `Play sound for ${letter}`}
    >
      <span className="text-4xl">{isPlaying ? '⏹️' : '🔊'}</span>
      <span className="text-2xl font-bold">
        {isPlaying ? 'Stop' : 'Listen'}
      </span>
    </button>
  );
}
