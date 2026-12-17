import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  QrCode,
  Zap,
  Clock,
  Presentation,
  Link2,
  Check,
} from 'lucide-react';
import { PRESENTATION_CONFIG } from '../data/analysisData';

interface HeaderProps {
  onOpenQr: () => void;
  presentationMode: boolean;
  onTogglePresentationMode: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildTestModeUrl(): string {
  if (typeof window === 'undefined') {
    return `${PRESENTATION_CONFIG.defaultQrUrl}/?mode=test`;
  }
  const url = new URL(window.location.href);
  url.search = '?mode=test';
  url.hash = '';
  return url.toString();
}

export function Header({
  onOpenQr,
  presentationMode,
  onTogglePresentationMode,
}: HeaderProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(
    PRESENTATION_CONFIG.defaultTimerSeconds
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copiedTestLink, setCopiedTestLink] = useState<boolean>(false);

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

  const handleCopyTestLink = async () => {
    try {
      await navigator.clipboard.writeText(buildTestModeUrl());
      setCopiedTestLink(true);
      window.setTimeout(() => setCopiedTestLink(false), 2000);
    } catch {
      setCopiedTestLink(false);
    }
  };

  const isLowTime = secondsLeft <= 30;
  const isFinished = secondsLeft === 0;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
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

        {/* 우측: 발표 모드 + 03:30 타이머 + 실험 배포 링크 복사 + QR코드 버튼 */}
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {/* 발표 모드 ON/OFF 토글 */}
          <button
            type="button"
            onClick={onTogglePresentationMode}
            aria-pressed={presentationMode}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
              presentationMode
                ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
            title="프로젝터 발표용 큰 글씨 & 오프닝 훅 배너 켜기/끄기"
          >
            <Presentation className="h-4 w-4" />
            <span>{presentationMode ? '발표 모드 ON' : '발표 모드 OFF'}</span>
          </button>

          {/* 03:30 카운트다운 컨트롤 */}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 transition-colors ${
              isFinished
                ? 'border-[#F43F5E]/40 bg-[#F43F5E]/5'
                : isLowTime
                  ? 'border-[#F43F5E]/30 bg-[#F43F5E]/5'
                  : isRunning
                    ? 'border-[#0EA5E9]/40 bg-[#0EA5E9]/5'
                    : 'border-slate-200 bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-1 pr-1">
              <Clock
                className={`h-3.5 w-3.5 ${
                  isLowTime
                    ? 'text-[#F43F5E]'
                    : isRunning
                      ? 'text-[#0EA5E9]'
                      : 'text-slate-500'
                }`}
              />
              <span
                className={`tabular-nums text-sm font-bold tracking-tight sm:text-base ${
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
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                isRunning
                  ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  : 'bg-[#0052A4] text-white hover:bg-[#004182]'
              }`}
              title={isRunning ? '타이머 일시정지' : '03:30 카운트다운 시작'}
            >
              {isRunning ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>정지</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>{secondsLeft === 0 ? '재시작' : '시작'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
              title="03:30으로 리셋"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {/* 실험 배포 링크 복사 (?mode=test) */}
          <button
            type="button"
            onClick={handleCopyTestLink}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              copiedTestLink
                ? 'border-[#10B981] bg-[#10B981] text-white'
                : 'border-slate-200 bg-white text-[#0F172A] hover:border-[#0052A4]/40 hover:bg-slate-50'
            }`}
            title="피험자 전용 클린 모드(?mode=test) 링크 복사"
          >
            {copiedTestLink ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>링크 복사됨!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-[#0052A4]" />
                <span>실험 배포 링크 복사</span>
              </>
            )}
          </button>

          {/* 현장 참여 QR코드 보기 버튼 */}
          <button
            type="button"
            onClick={onOpenQr}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0052A4]/25 bg-[#0052A4]/5 px-3 py-2 text-xs font-bold text-[#0052A4] transition-all hover:border-[#0052A4] hover:bg-[#0052A4] hover:text-white cursor-pointer"
          >
            <QrCode className="h-4 w-4" />
            <span>현장 참여 QR코드 보기</span>
          </button>
        </div>
      </div>
    </header>
  );
}
