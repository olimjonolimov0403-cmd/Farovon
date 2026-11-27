import React, { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Undo2,
  Play,
  Eye,
  CheckCircle2,
  Volume2,
  Delete,
  Trash2,
} from 'lucide-react';
import { ARABIC_LETTERS, type ArabicLetter } from '../data/arabicData';
import { speakArabic, playSoftFeedbackTone } from '../utils/audio';

interface WritingViewProps {
  initialLetterId?: string;
  practicedWriting: string[];
  onToggleWritingPracticed: (letterId: string) => void;
}

type WritingMode = 'canvas' | 'joiner';
type FormKey = 'isolated' | 'initial' | 'medial' | 'final';

interface DrawnStroke {
  points: Array<{ x: number; y: number }>;
  size: number;
}

const PRESET_WORDS = [
  { label: 'ب ي ت (дом)', ids: ['ba', 'ya', 'ta'] },
  { label: 'ك ت ا ب (книга)', ids: ['kaf', 'ta', 'alif', 'ba'] },
  { label: 'ق ل م (ручка)', ids: ['qaf', 'lam', 'mim'] },
  { label: 'د ر س (урок)', ids: ['dal', 'ra', 'sin'] },
];

export const WritingView: React.FC<WritingViewProps> = ({
  initialLetterId,
  practicedWriting,
  onToggleWritingPracticed,
}) => {
  const [mode, setMode] = useState<WritingMode>('canvas');
  const [selectedLetterId, setSelectedLetterId] = useState<string>(initialLetterId || 'ba');
  const [activeForm, setActiveForm] = useState<FormKey>('isolated');
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [brushSize, setBrushSize] = useState<number>(8);
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [animatingStep, setAnimatingStep] = useState<number | null>(null);
  const [animProgress, setAnimProgress] = useState<number>(0);

  // Joiner sandbox state
  const [joinerIds, setJoinerIds] = useState<string[]>(['kaf', 'ta', 'alif', 'ba']);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const currentStrokeRef = useRef<DrawnStroke | null>(null);
  const animTimerRef = useRef<number | null>(null);

  const selectedLetter: ArabicLetter =
    ARABIC_LETTERS.find((l) => l.id === selectedLetterId) || ARABIC_LETTERS[1];

  const displayedFormGlyph = selectedLetter.forms[activeForm];

  // Clear canvas strokes when switching letter or form
  const handleSelectLetter = (letterId: string) => {
    setSelectedLetterId(letterId);
    setStrokes([]);
    stopAnimation();
  };

  const handleSelectForm = (form: FormKey) => {
    setActiveForm(form);
    setStrokes([]);
    stopAnimation();
  };

  const stopAnimation = () => {
    if (animTimerRef.current !== null) {
      cancelAnimationFrame(animTimerRef.current);
      animTimerRef.current = null;
    }
    setAnimatingStep(null);
    setAnimProgress(0);
  };

  const handleReplayStrokeOrder = () => {
    stopAnimation();
    if (activeForm !== 'isolated') {
      setActiveForm('isolated');
    }
    const totalSteps = selectedLetter.strokes.length;
    if (totalSteps === 0) return;

    let step = 0;
    let startTime = performance.now();
    const stepDuration = 750;

    setAnimatingStep(0);
    setAnimProgress(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / stepDuration);
      setAnimatingStep(step);
      setAnimProgress(p);

      if (p >= 1) {
        step += 1;
        if (step >= totalSteps) {
          setTimeout(() => {
            setAnimatingStep(null);
            setAnimProgress(0);
          }, 600);
          return;
        }
        startTime = now;
      }
      animTimerRef.current = requestAnimationFrame(tick);
    };

    animTimerRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) {
        cancelAnimationFrame(animTimerRef.current);
      }
    };
  }, []);

  // Redraw user strokes on HTML5 canvas
  const redrawCanvas = (strokeList: DrawnStroke[], activeStroke?: DrawnStroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const all = activeStroke ? [...strokeList, activeStroke] : strokeList;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fbbf24'; // Crisp amber ink on black canvas
    ctx.fillStyle = '#fbbf24';

    for (const stroke of all) {
      if (stroke.points.length === 0) continue;
      ctx.lineWidth = stroke.size;
      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.size / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redrawCanvas(strokes);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [strokes, mode]);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPoint(e);
    currentStrokeRef.current = { points: [pt], size: brushSize };
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const pt = getPointerPoint(e);
    currentStrokeRef.current.points.push(pt);
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    isDrawingRef.current = false;
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    setStrokes((prev) => [...prev, finished]);
  };

  const isPracticed = practicedWriting.includes(selectedLetter.id);

  // Joiner computation
  const joinerLetters = joinerIds
    .map((id) => ARABIC_LETTERS.find((l) => l.id === id))
    .filter((l): l is ArabicLetter => Boolean(l));

  const joinedWordString = joinerLetters.map((l) => l.char).join('');

  const joinerAnalysis = joinerLetters.map((letter, index) => {
    const prevLetter = index > 0 ? joinerLetters[index - 1] : null;
    const nextLetter = index < joinerLetters.length - 1 ? joinerLetters[index + 1] : null;
    const connectsFromRight = Boolean(prevLetter && prevLetter.connectsLeft);
    const connectsToLeft = Boolean(nextLetter && letter.connectsLeft);

    let position: 'отдельная' | 'начальная' | 'серединная' | 'конечная' = 'отдельная';
    let glyph = letter.forms.isolated;
    if (connectsFromRight && connectsToLeft) {
      position = 'серединная';
      glyph = letter.forms.medial;
    } else if (!connectsFromRight && connectsToLeft) {
      position = 'начальная';
      glyph = letter.forms.initial;
    } else if (connectsFromRight && !connectsToLeft) {
      position = 'конечная';
      glyph = letter.forms.final;
    }

    return {
      letter,
      position,
      glyph,
      breaksAfter: Boolean(nextLetter && !letter.connectsLeft),
    };
  });

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-50 tracking-tight">
            Тренажер письма и соединений
          </h1>
          <p className="text-sm text-zinc-400">
            Учитесь писать буквы пальцем или мышью справа налево и соединять их в слова.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111114] border border-white/10 self-start md:self-auto">
          {[
            { id: 'canvas', label: 'Прописи на экране' },
            { id: 'joiner', label: 'Конструктор соединений' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as WritingMode)}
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

      {/* MODE 1: Interactive Touch Calligraphy Canvas */}
      {mode === 'canvas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Drawing Stage */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111114] border border-white/10 p-4 sm:p-6 space-y-4">
            {/* Top Bar inside Stage */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-zinc-50">
                  {selectedLetter.nameRu}
                </span>
                <button
                  type="button"
                  onClick={() => speakArabic(selectedLetter.char)}
                  aria-label="Произнести букву"
                  className="min-h-[38px] min-w-[38px] rounded-lg bg-zinc-900 border border-white/10 hover:border-amber-400/50 text-amber-400 flex items-center justify-center transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onToggleWritingPracticed(selectedLetter.id);
                  playSoftFeedbackTone('success');
                }}
                className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  isPracticed
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-900 border-white/10 text-zinc-200 hover:border-white/30'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isPracticed ? 'Пропись освоена' : 'Отметить освоенной'}</span>
              </button>
            </div>

            {/* 4 Forms Selector */}
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-zinc-950 border border-white/10">
              {(
                [
                  { id: 'isolated', label: 'Отдельная' },
                  { id: 'initial', label: 'Начальная' },
                  { id: 'medial', label: 'Середин.' },
                  { id: 'final', label: 'Конечная' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleSelectForm(f.id)}
                  className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                    activeForm === f.id
                      ? 'bg-zinc-800 text-amber-300'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Canvas Container */}
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl bg-[#070709] border border-white/15 overflow-hidden select-none">
              {/* Calligraphy Grid & Baseline */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Vertical centerline */}
                <div className="absolute top-0 bottom-0 left-1/2 w-px border-l border-dashed border-white/10" />
                {/* Writing baseline (строка письма) */}
                <div className="absolute left-4 right-4 top-[65%] h-px bg-amber-400/25" />
                <span className="absolute right-4 top-[66%] text-[10px] text-amber-400/60">
                  строка письма
                </span>
              </div>

              {/* Ghost Trace Letter */}
              {showGuide && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span
                    dir="rtl"
                    className="font-arabic-calligraphy text-[135px] sm:text-[175px] leading-none text-zinc-100/12 select-none"
                  >
                    {displayedFormGlyph}
                  </span>
                </div>
              )}

              {/* Animated Stroke Order SVG Overlay */}
              {animatingStep !== null && activeForm === 'isolated' && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="xMidYMid meet"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                >
                  {selectedLetter.strokes.map((st, idx) => {
                    if (idx > animatingStep) return null;
                    const progress = idx < animatingStep ? 1 : animProgress;
                    if (st.isDot) {
                      const [x, y] = st.points[0];
                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={2.5 * progress}
                          fill="#fbbf24"
                          opacity={0.95}
                        />
                      );
                    }
                    const pts = st.points;
                    const pathD = pts
                      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
                      .join(' ');
                    const curIdx = Math.min(
                      pts.length - 1,
                      Math.floor(progress * (pts.length - 1))
                    );
                    const curPt = pts[curIdx];

                    return (
                      <g key={idx}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="300"
                          strokeDashoffset={300 * (1 - progress)}
                          opacity={0.9}
                        />
                        {idx === animatingStep && (
                          <circle cx={curPt[0]} cy={curPt[1]} r="3.4" fill="#ffffff" />
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Active Touch/Mouse Drawing Layer */}
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative z-10 w-full h-full cursor-crosshair touch-none"
              />
            </div>

            {/* Stroke Hint */}
            <div className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-3 text-xs sm:text-sm text-zinc-300 flex items-center justify-between gap-3">
              <span>
                {animatingStep !== null && selectedLetter.strokes[animatingStep]
                  ? `Штрих ${animatingStep + 1}: ${selectedLetter.strokes[animatingStep].hintRu}`
                  : selectedLetter.writingTipRu}
              </span>
            </div>

            {/* Canvas Controls (Thumb-Friendly) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                  disabled={strokes.length === 0}
                  className="min-h-[44px] px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Отменить</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStrokes([])}
                  disabled={strokes.length === 0}
                  className="min-h-[44px] px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Очистить</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>{showGuide ? 'Скрыть контур' : 'Контур'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayStrokeOrder}
                  className="min-h-[44px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Как писать</span>
                </button>
              </div>
            </div>

            {/* Brush Thickness */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <label htmlFor="brush-size" className="text-xs text-zinc-400">
                Толщина пера: <span className="font-mono-tabular text-zinc-200">{brushSize}px</span>
              </label>
              <input
                id="brush-size"
                type="range"
                min={4}
                max={16}
                step={2}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-40 accent-amber-400"
              />
            </div>
          </div>

          {/* Right Panel: Letter Selector & Stroke Order Steps */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Выберите букву для прописи</span>
                <span className="font-mono-tabular">{practicedWriting.length}/28 освоено</span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {ARABIC_LETTERS.map((letter) => {
                  const isActive = letter.id === selectedLetter.id;
                  const done = practicedWriting.includes(letter.id);
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => handleSelectLetter(letter.id)}
                      className={`relative min-h-[48px] rounded-xl border font-arabic text-2xl flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold'
                          : done
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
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

            {/* Step-by-step Stroke Checklist */}
            <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 space-y-3">
              <div className="text-sm font-semibold text-zinc-100">
                Порядок штрихов для «{selectedLetter.nameRu}»
              </div>
              <div className="space-y-2">
                {selectedLetter.strokes.map((st, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm flex items-start gap-3 ${
                      animatingStep === idx
                        ? 'bg-amber-400/15 border-amber-400/60 text-amber-200'
                        : 'bg-zinc-950 border-white/8 text-zinc-300'
                    }`}
                  >
                    <span className="font-mono-tabular text-amber-400 font-semibold shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{st.hintRu}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Live Letter Joining Sandbox */}
      {mode === 'joiner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-[#111114] border border-white/10 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-50">
                  Конструктор соединений
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Нажимайте на буквы по порядку — увидите, как они соединяются справа налево.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakArabic(joinedWordString)}
                  disabled={joinerLetters.length === 0}
                  className="min-h-[40px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Озвучить</span>
                </button>
                <button
                  type="button"
                  onClick={() => setJoinerIds((prev) => prev.slice(0, -1))}
                  disabled={joinerIds.length === 0}
                  aria-label="Удалить последнюю букву"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-white/10 text-zinc-200 flex items-center justify-center transition-colors"
                >
                  <Delete className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setJoinerIds([])}
                  disabled={joinerIds.length === 0}
                  aria-label="Очистить слово"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-white/10 text-zinc-200 flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Joined Word Canvas */}
            <div className="rounded-2xl bg-zinc-950 border border-white/10 py-10 px-4 text-center min-h-[150px] flex flex-col items-center justify-center">
              {joinerLetters.length > 0 ? (
                <>
                  <div
                    dir="rtl"
                    className="font-arabic-calligraphy text-6xl sm:text-7xl text-amber-300 leading-relaxed"
                  >
                    {joinedWordString}
                  </div>
                  <div className="text-xs text-zinc-500 mt-2">
                    Собрано букв: {joinerLetters.length} (читайте справа налево)
                  </div>
                </>
              ) : (
                <div className="text-sm text-zinc-500">
                  Выберите буквы справа или внизу, чтобы собрать слово
                </div>
              )}
            </div>

            {/* Connection Breakdown */}
            {joinerAnalysis.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-zinc-400">
                  Как меняется форма каждой буквы (справа налево)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" dir="rtl">
                  {joinerAnalysis.map((item, idx) => (
                    <div
                      key={idx}
                      dir="ltr"
                      className="rounded-xl bg-zinc-950 border border-white/10 p-3 text-center space-y-1"
                    >
                      <div className="text-[11px] text-zinc-500 font-mono-tabular">
                        {idx + 1} · {item.position}
                      </div>
                      <div dir="rtl" className="font-arabic text-4xl text-zinc-100 leading-none py-1">
                        {item.glyph}
                      </div>
                      <div className="text-xs font-medium text-zinc-200">
                        {item.letter.nameRu}
                      </div>
                      <div
                        className={`text-[11px] ${
                          item.breaksAfter ? 'text-amber-400' : 'text-zinc-500'
                        }`}
                      >
                        {item.breaksAfter ? 'Разрыв слева' : 'Соединение'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Presets */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs text-zinc-400">Готовые примеры для проверки:</div>
              <div className="flex flex-wrap gap-2">
                {PRESET_WORDS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setJoinerIds(preset.ids)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Arabic Keyboard */}
          <div className="lg:col-span-5 rounded-2xl bg-[#111114] border border-white/10 p-5 space-y-3">
            <div className="text-xs font-medium text-zinc-400">
              Клавиатура букв (нажмите, чтобы добавить к слову)
            </div>
            <div className="grid grid-cols-7 gap-2">
              {ARABIC_LETTERS.map((letter) => (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() => {
                    if (joinerIds.length >= 8) return;
                    setJoinerIds((prev) => [...prev, letter.id]);
                    playSoftFeedbackTone('tap');
                  }}
                  className={`min-h-[48px] rounded-xl border font-arabic text-2xl flex items-center justify-center transition-colors ${
                    letter.connectsLeft
                      ? 'bg-zinc-950 border-white/10 text-zinc-100 hover:border-amber-400/50'
                      : 'bg-zinc-950 border-amber-400/30 text-amber-200 hover:border-amber-400'
                  }`}
                  title={`${letter.nameRu}${letter.connectsLeft ? '' : ' (не соединяется слева)'}`}
                >
                  {letter.char}
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed pt-1">
              Янтарной рамкой отмечены 6 букв (ا د ذ ر ز و), которые не соединяются со следующей буквой слева и создают разрыв в слове.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
