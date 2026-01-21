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
  const [feedbackStatus, setFeedbackStatus] = useState<'none' | 'success' | 'retry' | 'helping'>('none');
  const [attempts, setAttempts] = useState(0);

  const [isUsingTTS, setIsUsingTTS] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const speakWithFallback = useCallback((text: string, lang: string = 'hi-IN') => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      console.log("Speaking via TTS:", text);
      setIsUsingTTS(true);
      // Cancel any current speaking
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      
      utterance.onstart = () => {
         setIsPlaying(true);
         setOwlState('speaking');
      };
      utterance.onend = () => {
         setIsPlaying(false);
         setOwlState('idle');
         // Don't reset isUsingTTS here so the badge stays while on this letter
      };
      utterance.onerror = (e) => {
         if (e.error === 'interrupted' || e.error === 'canceled') {
           // Expected behavior when cancelling
           return;
         }
         console.error("TTS Error:", e.error, e);
         setIsPlaying(false);
         setOwlState('idle');
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
       console.warn("TTS not supported");
       setIsPlaying(false);
       setOwlState('idle');
    }
  }, []);

  const playAudio = useCallback((shouldPlay?: boolean) => {
    // Determine target state: if shouldPlay is provided, use it. Otherwise toggle current state.
    const targetPlayState = shouldPlay !== undefined ? shouldPlay : !isPlaying;

    // If we want to STOP (target is false)
    if (!targetPlayState) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      setOwlState('idle');
      return;
    }

    // If we want to PLAY (target is true)
    
    // 1. Check if TTS is active/speaking - if we are forcing play, maybe we want to restart or just let it be?
    // If we are already playing and shouldPlay is true, we might want to restart? 
    // Let's assume 'play' means 'ensure playing'. If already playing, do nothing or restart.
    // For simplicity, if already playing and forced true, let's just return to avoid restarting TTS loop if race condition hits.
    if (isPlaying && shouldPlay) {
      return; 
    }

    // 2. Try Audio Ref first
    if (!audioRef.current) return;

    // Reset TTS flag until we know we need it
    setIsUsingTTS(false); 

    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setOwlState('speaking');
        })
        .catch((err) => {
          if (err.name === 'NotAllowedError') {
            console.log("Autoplay blocked. User interaction required.");
            setIsPlaying(false);
            setOwlState('idle');
          } else if (err.name === 'NotSupportedError') {
             console.warn("Audio play() failed (NotSupported), trying TTS.");
             speakWithFallback(currentLetter.letter);
          } else {
            console.error("Playback error:", err);
            // If generic error (like 404 rejected promise), try TTS
             speakWithFallback(currentLetter.letter);
          }
        });
    }
  }, [currentLetter.letter, isPlaying, speakWithFallback]);

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setOwlState('idle');
  };

  const handleAudioError = () => {
    console.warn(`Audio element error for ${currentLetter.audioPath}, falling back to TTS.`);
    // Don't reset isPlaying here if we can avoid it, but speakWithFallback handles it.
    speakWithFallback(currentLetter.letter);
  };

  const checkPronunciation = useCallback((text: string) => {
    const normalizedText = text.trim().toLowerCase();
    const targetLetter = currentLetter.letter;
    const targetTransliteration = currentLetter.transliteration.toLowerCase();
    
    // Check against letter, transliteration, or any example words
    const isMatch = 
      normalizedText === targetLetter || 
      normalizedText === targetTransliteration ||
      currentLetter.words.some(w => w.word.includes(normalizedText) || w.meaning.toLowerCase().includes(normalizedText));

    if (isMatch) {
      setFeedbackStatus('success');
      setOwlState('celebrating');
      setAttempts(0);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      
      if (newAttempts >= 3) {
        setFeedbackStatus('helping');
        setOwlState('idle');
        // Auto replay after a short delay to let them see the message
        setTimeout(() => {
          playAudio(true);
          setAttempts(0); // Reset after help
        }, 1500);
      } else {
        setFeedbackStatus('retry');
        setOwlState('idle');
      }
    }
  }, [currentLetter, attempts, playAudio]);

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
        setFeedbackStatus('none');
      };

      recognitionRef.current.onend = () => {
        // Recognition ended
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setRecognizedText(text);
        checkPronunciation(text);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech error", event.error);
        setOwlState('idle');
        setFeedbackStatus('retry');
      };
    }
  }, [checkPronunciation]);

  const startListening = () => {
    if (recognitionRef.current && owlState !== 'listening') {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Error starting speech recognition:", e);
      }
    }
  };

  // Auto-play effect
  useEffect(() => {
    // Cleanup previous audio
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    // Attempt autoplay after delay
    const timer = setTimeout(() => {
      // Reset state for new letter
      setFeedbackStatus('none');
      setAttempts(0);
      setRecognizedText('');
      playAudio(true);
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
        <div className={`bg-white rounded-[2rem] shadow-xl w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center mb-8 z-0 border-8 transform transition-all duration-300 ${
            feedbackStatus === 'success' ? 'border-green-400 scale-110' : 
            feedbackStatus === 'retry' ? 'border-orange-300' :
            'border-orange-100 hover:scale-105'
          }`}>
          <h1 className={`text-[10rem] sm:text-[12rem] font-bold leading-none pb-4 transition-colors ${
            feedbackStatus === 'success' ? 'text-green-500' : 
            feedbackStatus === 'retry' ? 'text-orange-500' :
            'text-orange-500'
          }`}>
            {currentLetter.letter}
          </h1>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-4 items-center">
            <LetterPlayer 
                letter={currentLetter.letter} 
                isPlaying={isPlaying} 
                onToggle={() => playAudio()} 
            />
            {isUsingTTS && (
               <div className="absolute top-0 right-0 transform translate-x-full translate-y-1/2 ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-300">
                  Using TTS
               </div>
            )}
            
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

          {/* Feedback UI */}
          {feedbackStatus === 'success' && (
            <div className="mt-2 p-4 bg-green-100 rounded-xl border-4 border-green-400 text-green-800 animate-bounce text-center">
              <div className="text-3xl font-bold">🎉 Correct! / सही! 🎉</div>
            </div>
          )}

          {feedbackStatus === 'retry' && (
            <div className="mt-2 p-4 bg-orange-100 rounded-xl border-4 border-orange-300 text-orange-800 animate-pulse text-center">
              <div className="text-xl font-bold">Try again! / फिर से कोशिश करें</div>
              <div className="text-sm mt-1">Attempts: {attempts}/3</div>
            </div>
          )}

          {feedbackStatus === 'helping' && (
            <div className="mt-2 p-4 bg-blue-100 rounded-xl border-4 border-blue-300 text-blue-800 text-center">
              <div className="text-xl font-bold">Let&apos;s listen again...</div>
              <div className="text-sm mt-1">सुनीये और बोलिये</div>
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
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentLetter.audioPath}
        onEnded={handleAudioEnded}
        onError={handleAudioError}
        className="hidden"
      />
    </div>
  );
}
