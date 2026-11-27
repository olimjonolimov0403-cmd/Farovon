import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <div className="mb-6 rounded-2xl bg-[#111114] border border-amber-400/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Иконка Алиф"
            className="w-10 h-10 rounded-xl border border-white/10 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-zinc-100 truncate">
              Установите «Алиф» на телефон
            </div>
            <div className="text-xs text-zinc-400">
              Занятия, алфавит и прописи будут работать даже без интернета.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="min-h-[40px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Установить</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="min-h-[40px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Share className="w-4 h-4" />
              <span>Как установить на iPhone</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Скрыть предложение установки"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-400 hover:text-zinc-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#111114] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-zinc-50">
                Установка на iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Закрыть инструкцию"
                className="min-h-[40px] min-w-[40px] rounded-lg text-zinc-400 hover:text-zinc-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-sm text-zinc-300 leading-relaxed list-decimal list-inside">
              <li>
                Нажмите кнопку <strong className="text-zinc-50">Поделиться</strong> в нижней панели Safari.
              </li>
              <li>
                Пролистайте список вниз и выберите <strong className="text-zinc-50">На экран «Домой»</strong>.
              </li>
              <li>
                Нажмите <strong className="text-amber-300">Добавить</strong> — приложение появится как отдельная иконка и сможет работать офлайн.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-sm font-semibold transition-colors"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="mb-4 rounded-xl bg-amber-400/15 border border-amber-400/35 px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-200 flex items-center gap-2.5">
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>Нет подключения к сети — приложение работает в офлайн-режиме.</span>
    </div>
  );
};
