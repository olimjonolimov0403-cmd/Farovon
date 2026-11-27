import { useEffect, useState } from 'react';
import { Compass, Grid2X2, BookOpen, PenTool } from 'lucide-react';
import { CourseView } from './components/CourseView';
import { AlphabetView } from './components/AlphabetView';
import { ReadingView } from './components/ReadingView';
import { WritingView } from './components/WritingView';
import { OfflineIndicator, PWAInstallBanner } from './components/PWAControls';

type TabId = 'course' | 'alphabet' | 'reading' | 'writing';

const STORAGE_KEYS = {
  lessons: 'alif_completed_lessons_v1',
  letters: 'alif_learned_letters_v1',
  writing: 'alif_practiced_writing_v1',
};

function readStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('course');
  const [targetLetterId, setTargetLetterId] = useState<string>('ba');

  const [completedLessons, setCompletedLessons] = useState<number[]>(() =>
    readStorageArray<number>(STORAGE_KEYS.lessons, [])
  );
  const [learnedLetters, setLearnedLetters] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.letters, [])
  );
  const [practicedWriting, setPracticedWriting] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.writing, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lessons, JSON.stringify(completedLessons));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.letters, JSON.stringify(learnedLetters));
    } catch {
      // Ignore storage quota errors
    }
  }, [learnedLetters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.writing, JSON.stringify(practicedWriting));
    } catch {
      // Ignore storage quota errors
    }
  }, [practicedWriting]);

  const toggleLessonComplete = (lessonId: number) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const toggleLetterLearned = (letterId: string) => {
    setLearnedLetters((prev) =>
      prev.includes(letterId) ? prev.filter((id) => id !== letterId) : [...prev, letterId]
    );
  };

  const toggleWritingPracticed = (letterId: string) => {
    setPracticedWriting((prev) =>
      prev.includes(letterId) ? prev.filter((id) => id !== letterId) : [...prev, letterId]
    );
  };

  const handlePracticeWriting = (letterId: string) => {
    setTargetLetterId(letterId);
    setActiveTab('writing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeReading = (letterId: string) => {
    setTargetLetterId(letterId);
    setActiveTab('reading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: TabId; label: string; mobileLabel: string; icon: typeof Compass }> = [
    { id: 'course', label: 'Курс с нуля', mobileLabel: 'Курс', icon: Compass },
    { id: 'alphabet', label: 'Алфавит', mobileLabel: 'Алфавит', icon: Grid2X2 },
    { id: 'reading', label: 'Чтение', mobileLabel: 'Чтение', icon: BookOpen },
    { id: 'writing', label: 'Письмо', mobileLabel: 'Письмо', icon: PenTool },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Top Bar: 3-zone contract on desktop, clean single-row on mobile */}
      <header className="md:sticky md:top-0 z-30 bg-[#09090b]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleTabChange('course')}
            className="text-xl font-bold tracking-tight text-zinc-50 whitespace-nowrap shrink-0 hover:text-amber-300 transition-colors"
          >
            Алиф
          </button>

          {/* Zone 2: 4 single-line nav links on desktop */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-amber-400 text-zinc-50'
                      : 'border-transparent text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleTabChange(activeTab === 'writing' ? 'reading' : 'writing')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {activeTab === 'writing' ? 'Перейти к чтению' : 'Практика письма'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        <OfflineIndicator />
        <PWAInstallBanner />
        {activeTab === 'course' && (
          <CourseView
            completedLessons={completedLessons}
            learnedLetters={learnedLetters}
            practicedWriting={practicedWriting}
            onToggleLessonComplete={toggleLessonComplete}
            onToggleLetterLearned={toggleLetterLearned}
            onPracticeLetterWriting={handlePracticeWriting}
            onPracticeLetterReading={handlePracticeReading}
          />
        )}

        {activeTab === 'alphabet' && (
          <AlphabetView
            learnedLetters={learnedLetters}
            onToggleLetterLearned={toggleLetterLearned}
            onPracticeLetterWriting={handlePracticeWriting}
            onPracticeLetterReading={handlePracticeReading}
          />
        )}

        {activeTab === 'reading' && <ReadingView initialLetterId={targetLetterId} />}

        {activeTab === 'writing' && (
          <WritingView
            initialLetterId={targetLetterId}
            practicedWriting={practicedWriting}
            onToggleWritingPracticed={toggleWritingPracticed}
          />
        )}
      </main>

      {/* Desktop Subtle Footer */}
      <footer className="hidden md:block border-t border-white/10 py-6 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <span>Алиф · Обучение арабскому языку с нуля для студентов</span>
          <span className="font-mono-tabular">
            Изучено букв: {learnedLetters.length}/28 · Прописей: {practicedWriting.length}/28
          </span>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar (< 9% viewport height) */}
      <nav
        aria-label="Основная навигация"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-t border-white/10 pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-[60px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-amber-400' : 'text-zinc-400 active:text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
