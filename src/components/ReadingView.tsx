import React, { useMemo, useState } from 'react';
import { Volume2, Snail, Eye, EyeOff, RefreshCw, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { ARABIC_LETTERS, HARAKAT_LIST, READING_WORDS, type ArabicLetter } from '../data/arabicData';
import { speakArabic, playSoftFeedbackTone } from '../utils/audio';

interface ReadingViewProps {
  initialLetterId?: string;
}

type ReadingMode = 'syllables' | 'words' | 'quiz';

interface VowelOption {
  id: string;
  label: string;
  suffix: string;
  readSuffix: string;
  descRu: string;
}

const VOWEL_COMBINATIONS: VowelOption[] = [
  { id: 'fatha', label: 'Фатха (а)', suffix: 'َ', readSuffix: 'а', descRu: 'Краткий открытый звук «а»' },
  { id: 'kasra', label: 'Кясра (и)', suffix: 'ِ', readSuffix: 'и', descRu: 'Краткий чёткий звук «и»' },
  { id: 'damma', label: 'Дамма (у)', suffix: 'ُ', readSuffix: 'у', descRu: 'Краткий округлый звук «у»' },
  { id: 'sukun', label: 'Сукун (—)', suffix: 'ْ', readSuffix: '', descRu: 'Чистый согласный без гласного' },
  { id: 'shadda_a', label: 'Шадда + а', suffix: 'َّ', readSuffix: '(удв.)а', descRu: 'Удвоенная согласная + «а»' },
  { id: 'tanwin_fath', label: 'Танвин -ан', suffix: 'ًا', readSuffix: 'ан', descRu: 'Окончание «-ан» в конце слова' },
  { id: 'tanwin_kasr', label: 'Танвин -ин', suffix: 'ٍ', readSuffix: 'ин', descRu: 'Окончание «-ин» в конце слова' },
  { id: 'tanwin_damm', label: 'Танвин -ун', suffix: 'ٌ', readSuffix: 'ун', descRu: 'Окончание «-ун» в конце слова' },
  { id: 'long_a', label: 'Долгий аа', suffix: 'َا', readSuffix: 'аа', descRu: 'Фатха + Алиф тянут «аа»' },
  { id: 'long_i', label: 'Долгий ии', suffix: 'ِي', readSuffix: 'ии', descRu: 'Кясра + Йа тянут «ии»' },
  { id: 'long_u', label: 'Долгий уу', suffix: 'ُو', readSuffix: 'уу', descRu: 'Дамма + Уау тянут «уу»' },
];

function getConsonantBase(letter: ArabicLetter): string {
  const map: Record<string, string> = {
    alif: 'а',
    ba: 'б',
    ta: 'т',
    tha: 'с̱',
    jim: 'дж',
    ha_soft: 'х̣',
    kha: 'х',
    dal: 'д',
    dhal: 'з̱',
    ra: 'р',
    zay: 'з',
    sin: 'с',
    shin: 'ш',
    sad: 'с̣',
    dad: 'д̣',
    tah: 'т̣',
    zah: 'з̣',
    ayn: '‘',
    ghayn: 'г',
    fa: 'ф',
    qaf: 'к̣',
    kaf: 'к',
    lam: 'л',
    mim: 'м',
    nun: 'н',
    ha_light: 'х̱',
    waw: 'у',
    ya: 'й',
  };
  return map[letter.id] || letter.translit.split('/')[0].trim();
}

export const ReadingView: React.FC<ReadingViewProps> = ({ initialLetterId }) => {
  const [mode, setMode] = useState<ReadingMode>('syllables');
  const [selectedLetterId, setSelectedLetterId] = useState<string>(initialLetterId || 'ba');
  const [selectedVowelId, setSelectedVowelId] = useState<string>('fatha');
  const [showHarakat, setShowHarakat] = useState<boolean>(true);
  const [selectedWordId, setSelectedWordId] = useState<string>(READING_WORDS[0].id);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number; streak: number }>({
    correct: 0,
    total: 0,
    streak: 0,
  });

  const activeLetter =
    ARABIC_LETTERS.find((l) => l.id === selectedLetterId) || ARABIC_LETTERS[1];
  const activeVowel =
    VOWEL_COMBINATIONS.find((v) => v.id === selectedVowelId) || VOWEL_COMBINATIONS[0];

  const combinedArabic =
    activeLetter.id === 'alif' && activeVowel.id === 'long_a'
      ? 'آ'
      : `${activeLetter.char}${activeVowel.suffix}`;

  const consonantBase = getConsonantBase(activeLetter);
  const combinedReading =
    activeLetter.id === 'alif'
      ? activeVowel.readSuffix || 'а'
      : activeVowel.id === 'shadda_a'
      ? `${consonantBase}${consonantBase}а`
      : `${consonantBase}${activeVowel.readSuffix}`;

  const selectedWord =
    READING_WORDS.find((w) => w.id === selectedWordId) || READING_WORDS[0];

  // Build deterministic reading quiz questions from words & syllables
  const quizQuestions = useMemo(() => {
    const items = READING_WORDS.map((word, idx) => {
      const distractors = READING_WORDS.filter((w) => w.id !== word.id)
        .slice(idx % 4, (idx % 4) + 3)
        .map((w) => `${w.translit} — ${w.meaningRu}`);
      const correctText = `${word.translit} — ${word.meaningRu}`;
      const options = [...distractors];
      const insertPos = idx % 4;
      options.splice(insertPos, 0, correctText);
      return {
        arabic: word.arabic,
        arabicPlain: word.arabicNoHarakat,
        hint: `Категория: ${word.category}`,
        options,
        correctIndex: insertPos,
      };
    });
    return items;
  }, []);

  const currentQuiz = quizQuestions[quizIndex % quizQuestions.length];

  const handleQuizPick = (optionIdx: number) => {
    if (quizPicked !== null) return;
    setQuizPicked(optionIdx);
    const isCorrect = optionIdx === currentQuiz.correctIndex;
    playSoftFeedbackTone(isCorrect ? 'success' : 'error');
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
      streak: isCorrect ? prev.streak + 1 : 0,
    }));
  };

  const handleNextQuiz = () => {
    setQuizPicked(null);
    setQuizIndex((prev) => (prev + 1) % quizQuestions.length);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-50 tracking-tight">
            Практика чтения и огласовки
          </h1>
          <p className="text-sm text-zinc-400">
            Комбинируйте буквы с огласовками, разбирайте слова справа налево и проверяйте себя.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111114] border border-white/10 overflow-x-auto max-w-full">
          {[
            { id: 'syllables', label: 'Слоги и огласовки' },
            { id: 'words', label: 'Разбор слов' },
            { id: 'quiz', label: 'Тренажер чтения' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as ReadingMode)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === tab.id
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: Syllables & Harakat Combinator */}
      {mode === 'syllables' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Combinator Display Stage */}
            <div className="lg:col-span-5 rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Собранный слог</span>
                <span>{activeLetter.nameRu} + {activeVowel.label.split(' ')[0]}</span>
              </div>

              <div className="rounded-2xl bg-zinc-950 border border-white/10 py-10 px-4 flex flex-col items-center justify-center text-center space-y-3">
                <div
                  dir="rtl"
                  className="font-arabic-calligraphy text-7xl sm:text-8xl text-amber-300 leading-relaxed"
                >
                  {combinedArabic}
                </div>
                <div className="text-2xl font-bold text-zinc-50 tracking-wide">
                  [{combinedReading}]
                </div>
                <p className="text-xs text-zinc-400 max-w-xs">{activeVowel.descRu}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => speakArabic(combinedArabic)}
                  className="min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Прослушать слог</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakArabic(combinedArabic, { slow: true })}
                  className="min-h-[48px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Snail className="w-4 h-4 text-amber-400" />
                  <span>Медленно</span>
                </button>
              </div>

              {/* Vowel Selector */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="text-xs font-medium text-zinc-400">
                  Выберите огласовку или долготу
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {VOWEL_COMBINATIONS.map((v) => {
                    const isSelected = v.id === activeVowel.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVowelId(v.id);
                          const preview =
                            activeLetter.id === 'alif' && v.id === 'long_a'
                              ? 'آ'
                              : `${activeLetter.char}${v.suffix}`;
                          speakArabic(preview);
                        }}
                        className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                          isSelected
                            ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                            : 'bg-zinc-950 border-white/10 text-zinc-300 hover:border-white/25'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Letter Picker + Harakat Reference */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 space-y-3">
                <div className="text-xs font-medium text-zinc-400">
                  Выберите букву для подстановки огласовки
                </div>
                <div className="grid grid-cols-7 sm:grid-cols-7 gap-2">
                  {ARABIC_LETTERS.map((letter) => {
                    const isActive = letter.id === activeLetter.id;
                    return (
                      <button
                        key={letter.id}
                        type="button"
                        onClick={() => {
                          setSelectedLetterId(letter.id);
                          speakArabic(`${letter.char}${activeVowel.suffix}`);
                        }}
                        className={`min-h-[48px] rounded-xl border font-arabic text-2xl flex items-center justify-center transition-colors ${
                          isActive
                            ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold'
                            : 'bg-zinc-950 border-white/10 text-zinc-100 hover:border-white/30'
                        }`}
                        title={letter.nameRu}
                      >
                        {letter.char}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Harakat Cheat Sheet */}
              <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 space-y-4">
                <h2 className="text-base font-semibold text-zinc-100">
                  Справочник всех огласовок (Харакаты)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HARAKAT_LIST.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => speakArabic(h.exampleWithBa)}
                      className="text-left rounded-xl bg-zinc-950 border border-white/10 hover:border-amber-400/40 p-3.5 flex items-start gap-3.5 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center font-arabic text-3xl text-amber-300 shrink-0">
                        {h.exampleWithBa}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-zinc-100">{h.nameRu}</span>
                          <span className="text-xs font-mono-tabular text-amber-400">
                            [{h.exampleTranslit}]
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{h.ruleRu}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Word Breakdown (RTL) */}
      {mode === 'words' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Word Selector List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">
                Словарь для чтения ({READING_WORDS.length} слов)
              </span>
              <button
                type="button"
                onClick={() => setShowHarakat((v) => !v)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#111114] border border-white/10 text-xs font-medium text-zinc-200 hover:border-white/25 flex items-center gap-1.5 transition-colors"
              >
                {showHarakat ? <Eye className="w-3.5 h-3.5 text-amber-400" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-400" />}
                <span>{showHarakat ? 'Огласовки вкл.' : 'Без огласовок'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
              {READING_WORDS.map((word) => {
                const isSelected = word.id === selectedWord.id;
                return (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => {
                      setSelectedWordId(word.id);
                      speakArabic(word.arabic);
                    }}
                    className={`rounded-xl p-3.5 border text-left transition-colors min-h-[76px] flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#1b1914] border-amber-400'
                        : 'bg-[#111114] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div
                      dir="rtl"
                      className={`font-arabic text-2xl sm:text-3xl leading-tight ${
                        isSelected ? 'text-amber-300' : 'text-zinc-100'
                      }`}
                    >
                      {showHarakat ? word.arabic : word.arabicNoHarakat}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-zinc-200 truncate">{word.meaningRu}</span>
                      <span className="text-zinc-500 font-mono-tabular shrink-0">{word.translit}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Word Breakdown Stage */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <div className="text-xs text-zinc-400">
                  {selectedWord.category} · Уровень {selectedWord.lessonLevel}
                </div>
                <h2 className="text-2xl font-bold text-zinc-50 mt-1">
                  {selectedWord.meaningRu}
                </h2>
                <div className="text-sm text-amber-300 mt-0.5">
                  Читается: [{selectedWord.translit}]
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakArabic(selectedWord.arabic)}
                  className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Произнести</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakArabic(selectedWord.arabic, { slow: true })}
                  aria-label="Медленное произношение"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 flex items-center justify-center transition-colors"
                >
                  <Snail className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Big Word Display */}
            <div className="rounded-2xl bg-zinc-950 border border-white/10 py-8 px-4 text-center space-y-2">
              <div
                dir="rtl"
                className="font-arabic-calligraphy text-6xl sm:text-7xl text-zinc-50 leading-relaxed"
              >
                {showHarakat ? selectedWord.arabic : selectedWord.arabicNoHarakat}
              </div>
              <div className="text-xs text-zinc-500">
                Направление чтения: справа налево (←)
              </div>
            </div>

            {/* Letter-by-letter RTL Decomposition */}
            <div className="space-y-3">
              <div className="text-xs font-medium text-zinc-400">
                Пошаговый разбор букв (справа налево: 1 → {selectedWord.letters.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" dir="rtl">
                {selectedWord.letters.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    dir="ltr"
                    onClick={() => speakArabic(item.char)}
                    className="rounded-xl bg-zinc-950 border border-white/10 hover:border-amber-400/40 p-3 text-center space-y-1.5 transition-colors"
                  >
                    <div className="text-[11px] font-mono-tabular text-zinc-500">
                      Шаг {idx + 1} · {item.position}
                    </div>
                    <div className="font-arabic text-4xl text-amber-300 leading-none py-1">
                      {item.char}
                    </div>
                    <div className="text-xs font-medium text-zinc-200">{item.nameRu}</div>
                    <div className="text-xs text-zinc-400">звук: «{item.sound}»</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: Reading Trainer Quiz */}
      {mode === 'quiz' && (
        <div className="max-w-2xl mx-auto rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="text-xs sm:text-sm text-zinc-400">
              Вопрос <span className="font-mono-tabular text-zinc-100">{quizIndex + 1}</span> из{' '}
              <span className="font-mono-tabular">{quizQuestions.length}</span>
            </div>
            <div className="flex items-center gap-4 text-xs sm:text-sm font-mono-tabular">
              <span className="text-zinc-300">
                Верно: {quizScore.correct}/{quizScore.total}
              </span>
              <span className="text-amber-400">Серия: {quizScore.streak}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-950 border border-white/10 py-8 px-4 text-center space-y-4">
            <div className="text-xs text-zinc-400">{currentQuiz.hint}</div>
            <div
              dir="rtl"
              className="font-arabic-calligraphy text-6xl sm:text-7xl text-zinc-50 leading-relaxed"
            >
              {showHarakat ? currentQuiz.arabic : currentQuiz.arabicPlain}
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakArabic(currentQuiz.arabic)}
                className="min-h-[44px] px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-2 transition-colors"
              >
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>Прослушать подсказку</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHarakat((v) => !v)}
                className="min-h-[44px] px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                {showHarakat ? 'Скрыть огласовки' : 'Показать огласовки'}
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-zinc-400">
              Выберите правильное чтение и перевод:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQuiz.options.map((opt, idx) => {
                const answered = quizPicked !== null;
                const isRight = idx === currentQuiz.correctIndex;
                const isPickedWrong = quizPicked === idx && !isRight;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuizPick(idx)}
                    disabled={answered}
                    className={`min-h-[52px] px-4 py-3 rounded-xl border text-sm font-medium text-left flex items-center justify-between gap-2 transition-colors ${
                      answered && isRight
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                        : isPickedWrong
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-200'
                        : 'bg-zinc-950 border-white/10 text-zinc-200 hover:border-amber-400/50 hover:bg-zinc-900'
                    }`}
                  >
                    <span>{opt}</span>
                    {answered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {isPickedWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {quizPicked !== null && (
            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="text-xs sm:text-sm flex items-center gap-2 text-zinc-300">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {quizPicked === currentQuiz.correctIndex
                    ? 'Отлично! Вы правильно прочитали слово.'
                    : 'Попробуйте ещё раз со следующим словом.'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNextQuiz}
                className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm flex items-center gap-2 shrink-0 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Дальше</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
