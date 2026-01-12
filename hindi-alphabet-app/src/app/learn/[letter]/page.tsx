import Link from 'next/link';
import { notFound } from 'next/navigation';
import { vowels } from '@/data/alphabet';

export default async function LearnPage({
  params,
}: {
  params: Promise<{ letter: string }>;
}) {
  const { letter: encodedLetter } = await params;
  const letterChar = decodeURIComponent(encodedLetter);

  const currentIndex = vowels.findIndex((l) => l.letter === letterChar);

  if (currentIndex === -1) {
    notFound();
  }

  const currentLetter = vowels[currentIndex];
  const prevLetter = currentIndex > 0 ? vowels[currentIndex - 1] : null;
  const nextLetter = currentIndex < vowels.length - 1 ? vowels[currentIndex + 1] : null;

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
        <div className="w-24"></div> {/* Spacer for centering */}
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

        <p className="text-3xl text-slate-600 font-medium bg-white/50 px-6 py-2 rounded-xl">
          /{currentLetter.transliteration}/
        </p>

      </div>

      {/* Owl Mascot Placeholder */}
      <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-20">
        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-yellow-300 rounded-full flex items-center justify-center border-4 border-yellow-400 shadow-xl animate-bounce-slow">
           <span className="text-5xl sm:text-6xl">🦉</span>
        </div>
      </div>
    </div>
  );
}
