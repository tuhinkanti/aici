import { notFound } from 'next/navigation';
import { vowels } from '@/data/alphabet';
import LetterLearningContainer from '@/components/LetterLearningContainer';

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
    <LetterLearningContainer 
      key={currentLetter.letter}
      currentLetter={currentLetter}
      prevLetter={prevLetter}
      nextLetter={nextLetter}
    />
  );
}
