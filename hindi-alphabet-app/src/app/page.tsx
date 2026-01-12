import Link from "next/link";
import { vowels } from "@/data/alphabet";

const colors = [
  "bg-red-100 hover:bg-red-200 border-red-200 text-red-800",
  "bg-orange-100 hover:bg-orange-200 border-orange-200 text-orange-800",
  "bg-amber-100 hover:bg-amber-200 border-amber-200 text-amber-800",
  "bg-yellow-100 hover:bg-yellow-200 border-yellow-200 text-yellow-800",
  "bg-lime-100 hover:bg-lime-200 border-lime-200 text-lime-800",
  "bg-green-100 hover:bg-green-200 border-green-200 text-green-800",
  "bg-emerald-100 hover:bg-emerald-200 border-emerald-200 text-emerald-800",
  "bg-teal-100 hover:bg-teal-200 border-teal-200 text-teal-800",
  "bg-cyan-100 hover:bg-cyan-200 border-cyan-200 text-cyan-800",
  "bg-sky-100 hover:bg-sky-200 border-sky-200 text-sky-800",
  "bg-blue-100 hover:bg-blue-200 border-blue-200 text-blue-800",
  "bg-indigo-100 hover:bg-indigo-200 border-indigo-200 text-indigo-800",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <main className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 mb-4">
            हिंदी वर्णमाला
          </h1>
          <p className="text-xl text-slate-600">
            Hindi Alphabet Learning
          </p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {vowels.map((item, index) => {
            const colorClass = colors[index % colors.length];
            return (
              <Link
                key={item.letter}
                href={`/learn/${item.letter}`}
                className={`
                  aspect-square flex flex-col items-center justify-center
                  rounded-3xl border-4 shadow-sm transition-all duration-200
                  transform hover:scale-105 hover:shadow-md
                  ${colorClass}
                `}
              >
                <span className="text-6xl sm:text-7xl font-bold mb-2">
                  {item.letter}
                </span>
                <span className="text-lg font-medium opacity-75 uppercase">
                  {item.transliteration}
                </span>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}