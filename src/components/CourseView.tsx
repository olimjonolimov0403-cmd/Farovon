import React, { useState } from 'react';
import { Volume2, CheckCircle2, ArrowRight, PenTool, BookOpen, ChevronRight } from 'lucide-react';
import { ARABIC_LETTERS, COURSE_LESSONS, type ArabicLetter, type CourseLesson } from '../data/arabicData';
import { speakArabic, playSoftFeedbackTone } from '../utils/audio';

interface CourseViewProps {
  completedLessons: number[];
  learnedLetters: string[];
  practicedWriting: string[];
  onToggleLessonComplete: (lessonId: number) => void;
  onToggleLetterLearned: (letterId: string) => void;
  onPracticeLetterWriting: (letterId: string) => void;
  onPracticeLetterReading: (letterId: string) => void;
}

export const CourseView: React.FC<CourseViewProps> = ({
  completedLessons,
  learnedLetters,
  practicedWriting,
  onToggleLessonComplete,
  onToggleLetterLearned,
  onPracticeLetterWriting,
  onPracticeLetterReading,
}) => {
  const firstUnfinished =
    COURSE_LESSONS.find((l) => !completedLessons.includes(l.id))?.id ?? COURSE_LESSONS[0].id;
  const [activeLessonId, setActiveLessonId] = useState<number>(firstUnfinished);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const activeLesson: CourseLesson =
    COURSE_LESSONS.find((l) => l.id === activeLessonId) || COURSE_LESSONS[0];

  const lessonLetters: ArabicLetter[] = activeLesson.letterIds
    .map((id) => ARABIC_LETTERS.find((l) => l.id === id))
    .filter((l): l is ArabicLetter => Boolean(l));

  const handleSpeak = (text: string, key: string) => {
    speakArabic(text, {
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey((prev) => (prev === key ? null : prev)),
    });
  };

  const handleSelectQuizOption = (questionIndex: number, optionIndex: number, correctIndex: number) => {
    const key = `${activeLesson.id}-${questionIndex}`;
    setQuizAnswers((prev) => ({ ...prev, [key]: optionIndex }));
    playSoftFeedbackTone(optionIndex === correctIndex ? 'success' : 'error');
  };

  const isLessonCompleted = completedLessons.includes(activeLesson.id);
  const allQuizAnsweredCorrectly = activeLesson.quiz.every(
    (q, idx) => quizAnswers[`${activeLesson.id}-${idx}`] === q.correctIndex
  );

  const overallPercent = Math.round((completedLessons.length / COURSE_LESSONS.length) * 100);

  return (
    <div className="space-y-8">
      {/* Hero Progress Overview */}
      <section className="rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-amber-400/90 tracking-wide">
              Программа обучения с нуля · 5 последовательных модулей
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 [text-wrap:balance]">
              От первой буквы к свободному чтению и письму
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Изучайте арабский алфавит по шагам: слушайте произношение, разбирайте соединения букв справа налево и закрепляйте навык в прописях.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/10 shrink-0">
            <div>
              <div className="text-2xl font-bold font-mono-tabular text-zinc-50">
                {completedLessons.length}/{COURSE_LESSONS.length}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">Уроков пройдено</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-tabular text-amber-400">
                {learnedLetters.length}/28
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">Букв изучено</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-tabular text-zinc-50">
                {practicedWriting.length}/28
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">Прописей</div>
            </div>
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Общий прогресс курса</span>
            <span className="font-mono-tabular text-zinc-200">{overallPercent}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Two-Zone Desktop Split / Stacked Mobile Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Lesson Selector */}
        <aside className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-medium text-zinc-400 px-1 mb-2">
            Содержание курса
          </div>
          {COURSE_LESSONS.map((lesson) => {
            const isActive = lesson.id === activeLesson.id;
            const isDone = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveLessonId(lesson.id)}
                className={`w-full text-left rounded-xl p-4 transition-colors border min-h-[56px] flex items-start justify-between gap-3 ${
                  isActive
                    ? 'bg-[#18181c] border-amber-400/50 text-zinc-50'
                    : 'bg-[#111114] border-white/10 text-zinc-300 hover:bg-[#16161a] hover:border-white/20'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className={isActive ? 'text-amber-400 font-medium' : 'text-zinc-400'}>
                      {lesson.numberLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{lesson.durationMin} мин</span>
                    {isDone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-medium">Пройден</span>
                      </>
                    )}
                  </div>
                  <div className="text-sm font-semibold leading-snug text-zinc-100">
                    {lesson.titleRu}
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                    isActive ? 'text-amber-400 translate-x-0.5' : 'text-zinc-500'
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Right Zone: Active Lesson Workspace */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-7 space-y-6">
            {/* Lesson Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="text-amber-400 font-medium">{activeLesson.numberLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.letterIds.length} новых букв</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{activeLesson.durationMin} мин</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-50">
                  {activeLesson.titleRu}
                </h2>
                <p className="text-sm text-zinc-400">{activeLesson.goalRu}</p>
              </div>

              <button
                type="button"
                onClick={() => onToggleLessonComplete(activeLesson.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap ${
                  isLessonCompleted
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/20'
                    : 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isLessonCompleted ? 'Урок пройден' : 'Завершить урок'}</span>
              </button>
            </div>

            {/* Key Rules / Theory */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-zinc-200">
                1. Главные правила урока
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeLesson.theoryPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-zinc-950/80 border border-white/8 p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="text-sm font-semibold text-zinc-100">{point.title}</div>
                      <p className="text-sm text-zinc-400 leading-relaxed">{point.text}</p>
                    </div>
                    {point.exampleArabic && (
                      <div className="pt-2.5 border-t border-white/8 flex items-center justify-between gap-3">
                        <div>
                          <div
                            dir="rtl"
                            className="font-arabic text-2xl text-amber-300 leading-tight"
                          >
                            {point.exampleArabic}
                          </div>
                          {point.exampleRead && (
                            <div className="text-xs text-zinc-400 mt-0.5">{point.exampleRead}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSpeak(point.exampleArabic || '', `theory-${idx}`)}
                          aria-label="Произнести пример"
                          className={`min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center transition-colors ${
                            speakingKey === `theory-${idx}`
                              ? 'bg-amber-400 text-zinc-950 border-amber-400'
                              : 'bg-zinc-900 border-white/10 text-zinc-300 hover:text-zinc-50 hover:border-white/25'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Letters in This Lesson */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-200">
                  2. Буквы этого урока (нажмите, чтобы прослушать)
                </h3>
                <span className="text-xs text-zinc-500 font-mono-tabular">
                  {lessonLetters.filter((l) => learnedLetters.includes(l.id)).length}/{lessonLetters.length} изучено
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lessonLetters.map((letter) => {
                  const isLearned = learnedLetters.includes(letter.id);
                  const isSpeaking = speakingKey === `letter-${letter.id}`;
                  return (
                    <div
                      key={letter.id}
                      className="rounded-xl bg-zinc-950/80 border border-white/10 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleSpeak(letter.char, `letter-${letter.id}`)}
                          className="flex items-center gap-3.5 text-left group min-h-[44px]"
                        >
                          <div
                            className={`w-14 h-14 rounded-xl flex items-center justify-center font-arabic text-4xl border transition-colors shrink-0 ${
                              isSpeaking
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                : 'bg-zinc-900 border-white/10 text-zinc-50 group-hover:border-amber-400/50'
                            }`}
                          >
                            {letter.char}
                          </div>
                          <div>
                            <div className="text-base font-semibold text-zinc-100 flex items-center gap-2">
                              <span>{letter.nameRu}</span>
                              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                              Звук: {letter.translit} · {letter.connectsLeft ? 'Соединяется' : 'Не соединяется слева'}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleLetterLearned(letter.id)}
                          aria-label={isLearned ? 'Снять отметку изучения' : 'Отметить букву изученной'}
                          className={`min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                            isLearned
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-zinc-200'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {letter.articulationRu}
                      </p>

                      {/* Mini 4 Forms Strip */}
                      <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-white/8 text-center">
                        {[
                          { label: 'Конеч.', val: letter.forms.final },
                          { label: 'Серед.', val: letter.forms.medial },
                          { label: 'Начал.', val: letter.forms.initial },
                          { label: 'Отдел.', val: letter.forms.isolated },
                        ].map((f) => (
                          <div key={f.label} className="rounded-lg bg-zinc-900/80 py-1.5 px-1">
                            <div dir="rtl" className="font-arabic text-xl text-zinc-100 leading-none">
                              {f.val}
                            </div>
                            <div className="text-[10px] text-zinc-500 mt-1">{f.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Direct Practice Links */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onPracticeLetterWriting(letter.id)}
                          className="flex-1 min-h-[40px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <PenTool className="w-3.5 h-3.5 text-amber-400" />
                          <span>Прописать</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPracticeLetterReading(letter.id)}
                          className="flex-1 min-h-[40px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                          <span>С огласовками</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Mini Quiz */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-200">
                  3. Проверка понимания
                </h3>
                {allQuizAnsweredCorrectly && (
                  <span className="text-xs font-medium text-emerald-400">
                    Все ответы верны
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {activeLesson.quiz.map((q, qIdx) => {
                  const selectedIdx = quizAnswers[`${activeLesson.id}-${qIdx}`];
                  const hasAnswered = selectedIdx !== undefined;
                  const isCorrect = selectedIdx === q.correctIndex;

                  return (
                    <div
                      key={qIdx}
                      className="rounded-xl bg-zinc-950/80 border border-white/10 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-medium text-zinc-100 leading-snug">
                          {qIdx + 1}. {q.questionRu}
                        </p>
                        {q.arabicPrompt && (
                          <span
                            dir="rtl"
                            className="font-arabic text-3xl text-amber-300 shrink-0 leading-none px-2"
                          >
                            {q.arabicPrompt}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selectedIdx === optIdx;
                          const showRight = hasAnswered && optIdx === q.correctIndex;
                          const showWrong = isSelected && !isCorrect;

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectQuizOption(qIdx, optIdx, q.correctIndex)}
                              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-left border transition-colors ${
                                showRight
                                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                                  : showWrong
                                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-200'
                                  : 'bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div
                          className={`text-xs leading-relaxed pt-1 ${
                            isCorrect ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {isCorrect ? 'Верно: ' : 'Подсказка: '}
                          {q.explanationRu}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {activeLesson.id < COURSE_LESSONS.length && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isLessonCompleted) {
                        onToggleLessonComplete(activeLesson.id);
                      }
                      setActiveLessonId(activeLesson.id + 1);
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-100 text-zinc-950 hover:bg-white text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    <span>Следующий урок</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
