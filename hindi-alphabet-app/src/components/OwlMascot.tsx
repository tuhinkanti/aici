import React from 'react';
import Image from 'next/image';

export type OwlState = 'idle' | 'speaking' | 'listening' | 'celebrating';

interface OwlMascotProps {
  state: OwlState;
  className?: string;
  onClick?: () => void;
}

const OwlMascot: React.FC<OwlMascotProps> = ({ state, className = '', onClick }) => {
  // Determine animation classes based on state
  const getAnimationClass = () => {
    switch (state) {
      case 'speaking':
        return 'animate-pulse';
      case 'listening':
        return 'animate-bounce'; // Gentle bounce for listening
      case 'celebrating':
        return 'animate-spin-slow'; // Or a custom bounce
      case 'idle':
      default:
        return 'animate-none'; // Or a very slow breathe
    }
  };

  // We can also swap images if we had them, but for now we use CSS on the same image
  // or a container wrapper for transforms.
  
  // Custom animations in Tailwind can be defined in globals.css if standard ones aren't enough.
  // Standard: animate-pulse, animate-bounce, animate-spin.

  return (
    <div 
      className={`relative w-32 h-32 sm:w-40 sm:h-40 cursor-pointer transition-transform duration-300 hover:scale-105 ${className}`}
      onClick={onClick}
    >
      <div className={`w-full h-full ${getAnimationClass()}`}>
         <Image
            src="/images/owl/idle.svg"
            alt={`Owl Mascot - ${state}`}
            width={160}
            height={160}
            className="drop-shadow-xl"
            priority
         />
      </div>
      
      {/* Speech Bubble / Status Indicator (Optional but helpful) */}
      {state === 'listening' && (
        <div className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-2 animate-pulse">
          🎤
        </div>
      )}
       {state === 'speaking' && (
        <div className="absolute -top-4 -right-4 bg-blue-500 text-white rounded-full p-2 animate-bounce">
          🔊
        </div>
      )}
      {state === 'celebrating' && (
        <div className="absolute -top-4 -right-4 bg-green-500 text-white rounded-full p-2 animate-bounce">
          🎉
        </div>
      )}
    </div>
  );
};

export default OwlMascot;
