import React, { useMemo, useState } from 'react';
import { Volume2, CheckCircle2, PenTool, BookOpen, Snail } from 'lucide-react';
import { ARABIC_LETTERS, type ArabicLetter } from '../data/arabicData';
import { speakArabic } from '../utils/audio';

interface AlphabetViewProps {
  learnedLetters: string[];
  onToggleLetterLearned: (letterId: string) => void;
  onPracticeLetterWriting: (letterId: string) => void;
  onPracticeLetterReading: (letterId: string) => void;
}

type FilterType = 'all' | 'non-connectors' | 'emphatic' | 'throat' | 'descenders';

export const AlphabetView: React.FC<AlphabetViewProps> = ({
  learnedLetters,
  onToggleLetterLearned,
  onPracticeLetterWriting,
  onPracticeLetterReading,
}) => {
  const [selectedId, setSelectedId] = useState<string>(ARABIC_LETTERS[0].id);
  const [filter, setFilter] = useState<FilterType>('all');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const filteredLetters = useMemo(() => {
    switch (filter) {
      case 'non-connectors':
        return ARABIC_LETTERS.filter((l) => !l.connectsLeft);
      case 'emphatic':
        return ARABIC_LETTERS.filter((l) => l.category === 'эмфатическая');
      case 'throat':
        return ARABIC_LETTERS.filter((l) => l.category === 'гортанная');
      case 'descenders':
        return ARABIC_LETTERS.filter((l) => l.descendsBelowLine);
      default:
        return ARABIC_LETTERS;
    }
  }, [filter]);

  const selectedLetter: ArabicLetter =
    ARABIC_LETTERS.find((l) => l.id === selectedId) || ARABIC_LETTERS[0];

  const handleSelectLetter = (letter: ArabicLetter) => {
    setSelectedId(letter.id);
    speakArabic(letter.char, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handlePlay = (slow = false) => {
    speakArabic(selectedLetter.char, {
      slow,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const isSelectedLearned = learnedLetters.includes(selectedLetter.id);

  return (
    <div className="space-y-6">
      {/* Section Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-50 tracking-tight">
            Арабский алфавит · 28 букв
          </h1>
          <p className="text-sm text-zinc-400">
            Нажмите на любую букву, чтобы услышать произношение и увидеть все 4 формы написания в слове.
          </p>
        </div>

        {/* Interactive Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111114] border border-white/10 overflow-x-auto max-w-full">
          {[
            { id: 'all', label: 'Все 28' },
            { id: 'non-connectors', label: 'Несоединяемые (6)' },
            { id: 'throat', label: 'Гортанные' },
            { id: 'emphatic', label: 'Эмфатические' },
            { id: 'descenders', label: 'Под строкой' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as FilterType)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === tab.id
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Grid + Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alphabet Grid */}
        <div className="lg:col-span-7 grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {filteredLetters.map((letter) => {
            const isSelected = letter.id === selectedLetter.id;
            const isLearned = learnedLetters.includes(letter.id);

            return (
              <button
                key={letter.id}
                type="button"
                onClick={() => handleSelectLetter(letter)}
                className={`relative min-h-[84px] rounded-xl p-2.5 border flex flex-col items-center justify-between transition-all ${
                  isSelected
                    ? 'bg-[#1b1914] border-amber-400 text-amber-300'
                    : 'bg-[#111114] border-white/10 text-zinc-100 hover:bg-[#17171b] hover:border-white/25'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[10px] font-mono-tabular text-zinc-500">
                  <span>{String(letter.order).padStart(2, '0')}</span>
                  {isLearned && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>

                <span className="font-arabic text-3xl sm:text-4xl leading-none my-1">
                  {letter.char}
                </span>

                <span className="text-[11px] font-medium text-zinc-300 truncate max-w-full">
                  {letter.nameRu.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Letter Inspector */}
        <div className="lg:col-span-5 rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-6 space-y-5 lg:sticky lg:top-20">
          {/* Header with Big Arabic Glyph */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-20 h-20 rounded-2xl bg-zinc-950 border flex items-center justify-center font-arabic-calligraphy text-6xl transition-colors shrink-0 ${
                  isSpeaking
                    ? 'border-amber-400 text-amber-300'
                    : 'border-white/10 text-zinc-50'
                }`}
              >
                {selectedLetter.char}
              </div>
              <div className="space-y-1">
                <div className="text-xs text-zinc-400 font-mono-tabular">
                  Буква {selectedLetter.order} из 28 · Урок {selectedLetter.lessonId}
                </div>
                <h2 className="text-xl font-bold text-zinc-50">
                  {selectedLetter.nameRu}
                </h2>
                <div className="text-sm text-amber-300 font-medium">
                  Транскрипция: {selectedLetter.translit}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleLetterLearned(selectedLetter.id)}
              aria-label="Отметить изученной"
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0 ${
                isSelectedLearned
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-900 border-white/10 text-zinc-300 hover:text-zinc-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden sm:inline">
                {isSelectedLearned ? 'Изучена' : 'Изучить'}
              </span>
            </button>
          </div>

          {/* Audio Controls */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handlePlay(false)}
              className="min-h-[44px] rounded-xl bg-amber-400 text-zinc-950 hover:bg-amber-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Произнести</span>
            </button>
            <button
              type="button"
              onClick={() => handlePlay(true)}
              className="min-h-[44px] rounded-xl bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border border-white/10 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Snail className="w-4 h-4 text-amber-400" />
              <span>Медленно</span>
            </button>
          </div>

          {/* 4 Contextual Forms */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Формы в слове (читайте справа налево)</span>
              <span className={selectedLetter.connectsLeft ? 'text-zinc-400' : 'text-amber-300'}>
                {selectedLetter.connectsLeft ? 'Соединяется с обеих сторон' : 'Не соединяется слева'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { title: 'Конечная', desc: 'в конце', glyph: selectedLetter.forms.final },
                { title: 'Середин.', desc: 'в центре', glyph: selectedLetter.forms.medial },
                { title: 'Начальн.', desc: 'в начале', glyph: selectedLetter.forms.initial },
                { title: 'Отдельная', desc: 'сама по себе', glyph: selectedLetter.forms.isolated },
              ].map((form) => (
                <div
                  key={form.title}
                  className="rounded-xl bg-zinc-950 border border-white/10 p-2.5 text-center relative overflow-hidden"
                >
                  {/* Baseline visual reference */}
                  <div className="relative h-14 flex items-center justify-center">
                    <div className="absolute inset-x-2 bottom-4 h-px bg-amber-400/20" />
                    <span dir="rtl" className="font-arabic text-3xl text-zinc-50 relative z-10">
                      {form.glyph}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-zinc-200">{form.title}</div>
                  <div className="text-[10px] text-zinc-500">{form.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Articulation & Writing Tips */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div>
              <div className="text-xs font-medium text-zinc-400 mb-1">
                Артикуляция (как правильно произносить)
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {selectedLetter.articulationRu}
              </p>
            </div>
            <div>
              <div className="text-xs font-medium text-zinc-400 mb-1">
                Правило написания
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {selectedLetter.writingTipRu}
              </p>
            </div>
          </div>

          {/* Jump to Writing or Reading */}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onPracticeLetterWriting(selectedLetter.id)}
              className="min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs sm:text-sm font-medium text-zinc-100 flex items-center justify-center gap-2 transition-colors"
            >
              <PenTool className="w-4 h-4 text-amber-400" />
              <span>Писать букву</span>
            </button>
            <button
              type="button"
              onClick={() => onPracticeLetterReading(selectedLetter.id)}
              className="min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs sm:text-sm font-medium text-zinc-100 flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Читать слоги</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
