import { useState } from 'react';
import {
  Trophy,
  Clock,
  Star,
  MousePointerClick,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Columns2,
  Copy,
  Check,
  Send,
  BarChart3,
  LayoutDashboard,
} from 'lucide-react';
import {
  AB_MISSION_SCENARIO,
  type ExperimentGroup,
  type ExperimentSessionRecord,
} from '../../data/analysisData';
import {
  formatSessionJsonSnippet,
  type WebhookPostResult,
} from '../../utils/experimentStorage';
import type { VariantRatedResult } from './types';

interface Tab2ResultComparisonProps {
  group: ExperimentGroup;
  resultA: VariantRatedResult;
  resultB: VariantRatedResult;
  savedRecord: ExperimentSessionRecord | null;
  webhookStatus: WebhookPostResult | null;
  isCleanTestMode?: boolean;
  onRestart: () => void;
  onSwitchToCompareMode: () => void;
  onGoToTab3?: () => void;
  onExitTestMode?: () => void;
}

export function Tab2ResultComparison({
  group,
  resultA,
  resultB,
  savedRecord,
  webhookStatus,
  isCleanTestMode = false,
  onRestart,
  onSwitchToCompareMode,
  onGoToTab3,
  onExitTestMode,
}: Tab2ResultComparisonProps) {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const rawReduction =
    resultA.durationSec > 0
      ? ((resultA.durationSec - resultB.durationSec) / resultA.durationSec) *
        100
      : 0;
  const reductionPercent = Math.round(rawReduction * 10) / 10;
  const isFasterB = reductionPercent >= 0;
  const timeDiffSec =
    Math.round((resultA.durationSec - resultB.durationSec) * 10) / 10;

  const jsonSnippet = savedRecord
    ? formatSessionJsonSnippet(savedRecord)
    : '';

  const handleCopyJsonCode = async () => {
    if (!jsonSnippet) return;
    try {
      await navigator.clipboard.writeText(jsonSnippet);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 핵심 요약 배너: A안 vs B안 소요 시간 단축률 */}
      <div className="rounded-2xl border border-[#0052A4]/25 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-bold text-[#047857]">
              <Trophy className="h-3.5 w-3.5" />
              교차 실험 완료 ·{' '}
              {group === 'group1' ? '그룹 1 (A→B)' : '그룹 2 (B→A)'}
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-[#0F172A] sm:text-2xl">
              {isFasterB ? (
                <>
                  AI 자가진단(B안) 적용 시 과업 소요시간{' '}
                  <span className="tabular-nums text-[#0052A4]">
                    {reductionPercent}% 단축
                  </span>
                </>
              ) : (
                <>
                  A안 vs B안 소요시간 비교 결과{' '}
                  <span className="tabular-nums text-[#0052A4]">
                    ({Math.abs(timeDiffSec).toFixed(1)}초 차이)
                  </span>
                </>
              )}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {AB_MISSION_SCENARIO.correctReasonSummary}
            </p>
          </div>

          <div className="rounded-2xl border border-[#0052A4]/20 bg-[#0052A4]/5 px-5 py-3.5 text-right">
            <div className="text-xs font-semibold text-slate-500">
              소요 시간 단축률
            </div>
            <div className="mt-0.5 tabular-nums text-3xl font-extrabold text-[#0052A4]">
              {isFasterB
                ? `-${reductionPercent}%`
                : `+${Math.abs(reductionPercent)}%`}
            </div>
            <div className="mt-0.5 tabular-nums text-xs font-medium text-slate-500">
              {resultA.durationSec.toFixed(1)}초 →{' '}
              {resultB.durationSec.toFixed(1)}초
            </div>
          </div>
        </div>

        {/* 상세 A vs B 비교 카드 2열 */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* A안 결과 */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-[#0F172A] px-2.5 py-1 text-xs font-bold text-white">
                A안 · 현행 공공기관 안내문
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  resultA.isCorrect ? 'text-[#10B981]' : 'text-[#F43F5E]'
                }`}
              >
                {resultA.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>정답 판별</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    <span>오답 판별</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  <span>소요 시간</span>
                </div>
                <div className="mt-1 tabular-nums text-lg font-extrabold text-[#0F172A]">
                  {resultA.durationSec.toFixed(1)}초
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Star className="h-3 w-3" />
                  <span>편의성 별점</span>
                </div>
                <div className="mt-1 tabular-nums text-lg font-extrabold text-[#0F172A]">
                  {resultA.rating} / 5
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <MousePointerClick className="h-3 w-3" />
                  <span>탐색(클릭/스크롤)</span>
                </div>
                <div className="mt-1 tabular-nums text-sm font-extrabold text-[#0F172A]">
                  {resultA.clickCount} / {resultA.scrollCount}회
                </div>
              </div>
            </div>
          </div>

          {/* B안 결과 */}
          <div className="rounded-2xl border-2 border-[#0052A4]/35 bg-[#0052A4]/[0.03] p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-[#0052A4] px-2.5 py-1 text-xs font-bold text-white">
                B안 · AI 3단계 자가진단 UX
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  resultB.isCorrect ? 'text-[#10B981]' : 'text-[#F43F5E]'
                }`}
              >
                {resultB.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>정답 판별</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    <span>오답 판별</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white p-3 ring-1 ring-[#0052A4]/20">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3 text-[#0052A4]" />
                  <span>소요 시간</span>
                </div>
                <div className="mt-1 tabular-nums text-lg font-extrabold text-[#0052A4]">
                  {resultB.durationSec.toFixed(1)}초
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-[#0052A4]/20">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Star className="h-3 w-3 text-[#0052A4]" />
                  <span>편의성 별점</span>
                </div>
                <div className="mt-1 tabular-nums text-lg font-extrabold text-[#0052A4]">
                  {resultB.rating} / 5
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-[#0052A4]/20">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <MousePointerClick className="h-3 w-3 text-[#0052A4]" />
                  <span>클릭 수</span>
                </div>
                <div className="mt-1 tabular-nums text-sm font-extrabold text-[#0052A4]">
                  {resultB.clickCount}회 (스크롤 0)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2중 안전 데이터 수집: 카톡 회수용 1줄 JSON 복사 박스 */}
        {jsonSnippet && (
          <div className="mt-5 rounded-2xl border border-[#0EA5E9]/30 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <Send className="h-3.5 w-3.5 text-[#0052A4]" />
                  <span>사전 실험 데이터 회수용 (2중 안전 백업)</span>
                  {webhookStatus?.configured && (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        webhookStatus.sent
                          ? 'bg-[#10B981]/15 text-[#047857]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {webhookStatus.sent
                        ? '웹훅 자동 전송 완료'
                        : '로컬 저장 완료 (웹훅 대기)'}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  아래 버튼을 눌러 1줄 JSON 코드를 복사한 뒤 카카오톡으로 전송하면{' '}
                  <code className="font-mono text-[#0052A4]">preTestSessions</code>
                  에 바로 영구 탑재할 수 있습니다.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyJsonCode}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  copiedCode
                    ? 'bg-[#10B981] text-white'
                    : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>복사 완료! 카톡으로 보내주세요</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>실험 결과 코드 복사하기 (카톡 전송용)</span>
                  </>
                )}
              </button>
            </div>

            <pre className="mt-2.5 overflow-x-auto rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-700">
              {jsonSnippet}
            </pre>
          </div>
        )}

        {/* 하단 액션 버튼 */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="text-xs text-slate-500">
            * 방금 완료된 실험 결과는 현재 기기 <code className="font-mono">localStorage</code>에 즉시 저장됩니다.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>다시 테스트하기</span>
            </button>
            {isCleanTestMode && onExitTestMode ? (
              <button
                type="button"
                onClick={onExitTestMode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0052A4] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#004182] cursor-pointer"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>전체 분석 대시보드 구경하기</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onSwitchToCompareMode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0052A4]/30 bg-[#0052A4]/5 px-3.5 py-2 text-xs font-bold text-[#0052A4] transition-colors hover:bg-[#0052A4]/10 cursor-pointer"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span>50:50 비교 보기</span>
                </button>
                {onGoToTab3 && (
                  <button
                    type="button"
                    onClick={onGoToTab3}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0052A4] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#004182] cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>Tab 3 실시간 결과 보기</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
