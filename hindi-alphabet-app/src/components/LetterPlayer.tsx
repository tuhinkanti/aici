'use client';

interface LetterPlayerProps {
  letter: string;
  isPlaying: boolean;
  onToggle: () => void;
}

export default function LetterPlayer({ letter, isPlaying, onToggle }: LetterPlayerProps) {
  return (
    <button
      onClick={onToggle}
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
