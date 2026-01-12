'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Letter } from '@/data/alphabet';
import OwlMascot from '@/components/OwlMascot';
import LetterPlayer from '@/components/LetterPlayer';

interface LetterLearningContainerProps {
  currentLetter: Letter;
  prevLetter: Letter | null;
  nextLetter: Letter | null;
}

export default function LetterLearningContainer({
  currentLetter,
  prevLetter,
  nextLetter,
}: LetterLearningContainerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [owlState, setOwlState] = useState<'idle' | 'speaking' | 'listening' | 'celebrating'>('idle');
  const [recognizedText, setRecognizedText] = useState<string>('');
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSpeechSupported(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'hi-IN';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        setOwlState('listening');
        setRecognizedText('');
      };

      recognitionRef.current.onend = () => {
        setOwlState((prev) => prev === 'listening' ? 'idle' : prev);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setRecognizedText(text);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech error", event.error);
        setOwlState('idle');
      };
    }
  }, []);

  const startListening = () => {
    if (recognitionRef.current && owlState !== 'listening') {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Error starting speech recognition:", e);
      }
    }
  };

  const playAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentLetter.audioPath);
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setOwlState('idle');
      };
      audioRef.current.onerror = () => {
        console.error(`Error loading audio: ${currentLetter.audioPath}`);
        setIsPlaying(false);
        setOwlState('idle');
      };
    }

    if (isPlaying) {
        // Stop logic
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
        setOwlState('idle');
    } else {
        // Play logic
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    setIsPlaying(true);
                    setOwlState('speaking');
                })
                .catch((err) => {
                    console.error("Playback error (autoplay blocked?):", err);
                    setIsPlaying(false);
                    setOwlState('idle');
                });
        }
    }
  }, [currentLetter.audioPath, isPlaying]);

  // Auto-play effect
  useEffect(() => {
    // Cleanup previous audio
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
    }
    
    // Attempt autoplay after delay
    const timer = setTimeout(() => {
       // We only play if not already playing (though we just reset it)
       // We create a new Audio instance inside playAudio if null
       playAudio();
    }, 500);

    return () => {
      clearTimeout(timer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [currentLetter.audioPath, playAudio]);

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col p-4">
      {/* Header / Navigation */}
      <div className="flex justify-between items-center mb-4 sm:mb-8">
        <Link
          href="/"
          className="bg-white text-blue-600 px-4 py-2 rounded-full shadow-md font-bold hover:bg-blue-50 transition-colors flex items-center gap-2"
        >
          <span>🏠</span> <span>Home</span>
        </Link>
        <div className="text-xl font-bold text-blue-800 hidden sm:block">Hindi Varnamala</div>
        <div className="w-24"></div> 
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full max-w-4xl mx-auto">
        
        {/* Navigation Arrows */}
        <div className="w-full flex justify-between items-center absolute top-1/2 -translate-y-1/2 z-10 px-2 sm:px-8 pointer-events-none">
           {prevLetter ? (
            <Link
              href={`/learn/${prevLetter.letter}`}
              className="bg-white/90 p-4 rounded-full shadow-lg hover:bg-white transition-all text-2xl pointer-events-auto border-2 border-blue-100 hover:scale-110 active:scale-95"
              aria-label="Previous letter"
            >
              ⬅️
            </Link>
          ) : (
            <div className="w-16"></div> 
          )}

          {nextLetter ? (
            <Link
              href={`/learn/${nextLetter.letter}`}
              className="bg-white/90 p-4 rounded-full shadow-lg hover:bg-white transition-all text-2xl pointer-events-auto border-2 border-blue-100 hover:scale-110 active:scale-95"
               aria-label="Next letter"
            >
              ➡️
            </Link>
          ) : (
             <div className="w-16"></div>
          )}
        </div>

        {/* Letter Card */}
        <div className="bg-white rounded-[2rem] shadow-xl w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center mb-8 z-0 border-8 border-orange-100 transform hover:scale-105 transition-transform duration-300">
          <h1 className="text-[10rem] sm:text-[12rem] font-bold text-orange-500 leading-none pb-4">
            {currentLetter.letter}
          </h1>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-4 items-center">
            <LetterPlayer 
                letter={currentLetter.letter} 
                isPlaying={isPlaying} 
                onToggle={playAudio} 
            />
            
            {isSpeechSupported && (
              <button
                onClick={startListening}
                disabled={owlState === 'listening' || owlState === 'speaking'}
                className={`mt-8 bg-green-500 hover:bg-green-600 text-white rounded-full px-8 py-4 shadow-xl transform transition-all hover:scale-110 active:scale-95 flex items-center justify-center gap-3 border-4 border-green-200 ${owlState === 'listening' || owlState === 'speaking' ? 'opacity-50 cursor-not-allowed scale-100' : ''}`}
                aria-label="Speak letter"
              >
                <span className="text-4xl">🎙️</span>
                <span className="text-2xl font-bold">
                  {owlState === 'listening' ? '...' : 'Speak'}
                </span>
              </button>
            )}
          </div>

          {recognizedText && (
            <div className="mt-2 p-4 bg-yellow-100 rounded-xl border-2 border-yellow-300 text-yellow-900 animate-fade-in text-center max-w-md">
              <div className="text-sm uppercase tracking-wide opacity-70 mb-1">I heard:</div>
              <div className="text-2xl font-bold">&quot;{recognizedText}&quot;</div>
            </div>
          )}
          
          {!isSpeechSupported && (
             <div className="mt-2 text-slate-400 text-sm">Speech recognition not supported in this browser</div>
          )}
        </div>

        <p className="text-3xl text-slate-600 font-medium bg-white/50 px-6 py-2 rounded-xl mt-6">
          /{currentLetter.transliteration}/
        </p>

      </div>

      {/* Owl Mascot */}
      <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-20">
        <OwlMascot state={owlState} />
      </div>
    </div>
  );
}
