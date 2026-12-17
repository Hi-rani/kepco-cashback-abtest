import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  QrCode,
  Zap,
  Clock,
  ChevronLeft,
  ChevronRight,
  Link2,
  Check,
} from 'lucide-react';
import { PRESENTATION_CONFIG } from '../data/analysisData';
import { buildTestModeUrl } from './Header';

export const SLIDE_TITLES = [
  '표지',
  '핵심문제 정의',
  '2024 전력 데이터',
  '라이브 A/B 체험',
  'N=10 실증 리포트',
  '행정 자원 ROI',
  '확장 비전',
] as const;

interface SlideTopBarProps {
  currentSlide: number; // 0..6
  totalSlides: number;
  onSelectSlide: (idx: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenQr: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SlideTopBar({
  currentSlide,
  totalSlides,
  onSelectSlide,
  onPrev,
  onNext,
  onOpenQr,
}: SlideTopBarProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(
    PRESENTATION_CONFIG.defaultTimerSeconds
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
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
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const isLowTime = secondsLeft <= 30;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white px-4 lg:px-6">
      {/* 좌측: 브랜드 + 슬라이드 인디케이터 1~7 */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => onSelectSlide(0)}
          className="flex shrink-0 items-center gap-2 text-left cursor-pointer"
          title="표지(1번 슬라이드)로 이동"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052A4] text-white">
            <Zap className="h-4 w-4" strokeWidth={2.3} />
          </div>
          <span className="hidden text-sm font-extrabold tracking-tight text-[#0F172A] xl:inline">
            {PRESENTATION_CONFIG.projectTitle}
          </span>
        </button>

        <div className="hidden h-5 w-px bg-slate-200 md:block" />

        {/* 슬라이드 번호 퀵 점프 */}
        <nav
          aria-label="슬라이드 선택"
          className="flex items-center gap-1"
        >
          {SLIDE_TITLES.map((title, idx) => {
            const active = idx === currentSlide;
            return (
              <button
                key={title}
                type="button"
                onClick={() => onSelectSlide(idx)}
                title={`${idx + 1}. ${title}`}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0052A4] text-white shadow-xs'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
              >
                <span className="tabular-nums">{idx + 1}</span>
                {active && (
                  <span className="hidden sm:inline">{title}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 우측: 슬라이드 번호(1/7) + 03:30 타이머 + QR 라이브 참여 */}
      <div className="flex shrink-0 items-center gap-2">
        {/* 이전/다음 & 1 / 7 */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-1.5 py-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentSlide === 0}
            className="rounded-lg p-1 text-slate-600 transition-colors hover:bg-white hover:text-[#0F172A] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            aria-label="이전 슬라이드"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="tabular-nums px-1.5 text-xs font-extrabold text-[#0F172A]">
            {currentSlide + 1} / {totalSlides}
          </span>
          <button
            type="button"
            onClick={onNext}
            disabled={currentSlide === totalSlides - 1}
            className="rounded-lg p-1 text-slate-600 transition-colors hover:bg-white hover:text-[#0F172A] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            aria-label="다음 슬라이드"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* 03:30 발표 타이머 */}
        <div
          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 ${
            isLowTime
              ? 'border-[#F43F5E]/40 bg-[#F43F5E]/5'
              : isRunning
                ? 'border-[#0EA5E9]/40 bg-[#0EA5E9]/5'
                : 'border-slate-200 bg-[#F8FAFC]'
          }`}
        >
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
            className={`tabular-nums text-sm font-extrabold ${
              isLowTime
                ? 'text-[#F43F5E]'
                : isRunning
                  ? 'text-[#0052A4]'
                  : 'text-[#0F172A]'
            }`}
          >
            {formatTime(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={handleToggleTimer}
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer ${
              isRunning
                ? 'bg-[#0F172A] hover:bg-[#1E293B]'
                : 'bg-[#0052A4] hover:bg-[#004182]'
            }`}
          >
            {isRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={handleResetTimer}
            className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-[#0F172A] cursor-pointer"
            title="03:30 리셋"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {/* 실험 링크 복사 (?mode=test) */}
        <button
          type="button"
          onClick={handleCopyTestLink}
          className={`hidden items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer lg:inline-flex ${
            copiedLink
              ? 'border-[#10B981] bg-[#10B981] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
          title="피험자 전용 링크(?mode=test) 복사"
        >
          {copiedLink ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Link2 className="h-3.5 w-3.5 text-[#0052A4]" />
          )}
          <span>{copiedLink ? '복사됨' : '실험 링크'}</span>
        </button>

        {/* QR 라이브 참여 버튼 */}
        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0052A4] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#004182] cursor-pointer"
        >
          <QrCode className="h-3.5 w-3.5" />
          <span>QR 라이브 참여</span>
        </button>
      </div>
    </header>
  );
}
