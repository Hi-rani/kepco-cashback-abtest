import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  QrCode,
  Zap,
  Clock,
} from 'lucide-react';
import { PRESENTATION_CONFIG } from '../data/analysisData';

interface HeaderProps {
  onOpenQr: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function Header({ onOpenQr }: HeaderProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(
    PRESENTATION_CONFIG.defaultTimerSeconds
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return;
    }

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRunning, secondsLeft]);

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(PRESENTATION_CONFIG.defaultTimerSeconds);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(PRESENTATION_CONFIG.defaultTimerSeconds);
  };

  const isLowTime = secondsLeft <= 30;
  const isFinished = secondsLeft === 0;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* 좌측: 브랜드 & 프로젝트 타이틀 */}
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0052A4] text-white shadow-sm">
            <Zap className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-[11px] font-semibold tracking-tight text-[#0052A4]">
                {PRESENTATION_CONFIG.projectBadge}
              </span>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                {PRESENTATION_CONFIG.presenterLabel}
              </span>
            </div>
            <h1 className="mt-0.5 text-sm leading-snug font-bold tracking-tight text-[#0F172A] sm:truncate sm:text-lg">
              {PRESENTATION_CONFIG.projectTitle}
            </h1>
          </div>
        </div>

        {/* 우측: 발표 타이머 + 현장 참여 QR코드 버튼 */}
        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          {/* 03:30 카운트다운 컨트롤 */}
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 transition-colors ${
              isFinished
                ? 'border-[#F43F5E]/40 bg-[#F43F5E]/5'
                : isLowTime
                  ? 'border-[#F43F5E]/30 bg-[#F43F5E]/5'
                  : isRunning
                    ? 'border-[#0EA5E9]/40 bg-[#0EA5E9]/5'
                    : 'border-slate-200 bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-1.5 pr-1">
              <Clock
                className={`h-4 w-4 ${
                  isLowTime
                    ? 'text-[#F43F5E]'
                    : isRunning
                      ? 'text-[#0EA5E9]'
                      : 'text-slate-500'
                }`}
              />
              <span className="text-xs font-medium text-slate-500">발표</span>
              <span
                className={`tabular-nums text-base font-bold tracking-tight ${
                  isLowTime
                    ? 'text-[#F43F5E]'
                    : isRunning
                      ? 'text-[#0052A4]'
                      : 'text-[#0F172A]'
                }`}
                aria-live="polite"
              >
                {formatTime(secondsLeft)}
              </span>
            </div>

            <div className="h-4 w-px bg-slate-200" />

            <button
              type="button"
              onClick={handleToggleTimer}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                isRunning
                  ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  : 'bg-[#0052A4] text-white hover:bg-[#004182]'
              }`}
              title={isRunning ? '타이머 일시정지' : '03:30 카운트다운 시작'}
            >
              {isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>일시정지</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>{secondsLeft === 0 ? '다시 시작' : '시작'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
              title="03:30으로 리셋"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>리셋</span>
            </button>
          </div>

          {/* 현장 참여 QR코드 보기 버튼 */}
          <button
            type="button"
            onClick={onOpenQr}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0052A4]/20 bg-[#0052A4]/5 px-3.5 py-2 text-xs font-semibold text-[#0052A4] transition-all hover:border-[#0052A4]/40 hover:bg-[#0052A4] hover:text-white cursor-pointer sm:text-sm"
          >
            <QrCode className="h-4 w-4" />
            <span>현장 참여 QR코드 보기</span>
          </button>
        </div>
      </div>
    </header>
  );
}
