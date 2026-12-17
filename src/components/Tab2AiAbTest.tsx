import { useState } from 'react';
import {
  FlaskConical,
  Columns2,
  Shuffle,
  ArrowRight,
  Target,
  Workflow,
  RotateCcw,
  Pin,
} from 'lucide-react';
import {
  AB_MISSION_SCENARIO,
  AI_PIPELINE_STAGES,
  type ExperimentGroup,
  type ExperimentSessionRecord,
  type VariantId,
} from '../data/analysisData';
import {
  postToWebhookIfConfigured,
  saveLiveExperimentSession,
  type WebhookPostResult,
} from '../utils/experimentStorage';
import { Tab2ControlPlanA } from './tab2/Tab2ControlPlanA';
import { Tab2TreatmentPlanB } from './tab2/Tab2TreatmentPlanB';
import { Tab2EvalModal } from './tab2/Tab2EvalModal';
import { Tab2ResultComparison } from './tab2/Tab2ResultComparison';
import type { VariantCompletionPayload, VariantRatedResult } from './tab2/types';

type Tab2ViewMode = 'experiment' | 'compare';
type ExperimentStage = 'intro' | 'task1' | 'task2' | 'completed';

interface Tab2AiAbTestProps {
  isCleanTestMode?: boolean;
  onGoToTab3?: () => void;
  onExitTestMode?: () => void;
}

export function Tab2AiAbTest({
  isCleanTestMode = false,
  onGoToTab3,
  onExitTestMode,
}: Tab2AiAbTestProps) {
  const [viewMode, setViewMode] = useState<Tab2ViewMode>('experiment');

  // 교차 실험 상태
  const [stage, setStage] = useState<ExperimentStage>('intro');
  const [group, setGroup] = useState<ExperimentGroup>('group1');
  const [pendingEval, setPendingEval] =
    useState<VariantCompletionPayload | null>(null);
  const [resultA, setResultA] = useState<VariantRatedResult | null>(null);
  const [resultB, setResultB] = useState<VariantRatedResult | null>(null);
  const [savedRecord, setSavedRecord] =
    useState<ExperimentSessionRecord | null>(null);
  const [webhookStatus, setWebhookStatus] =
    useState<WebhookPostResult | null>(null);

  const effectiveViewMode: Tab2ViewMode = isCleanTestMode
    ? 'experiment'
    : viewMode;

  const startExperiment = (chosenGroup: ExperimentGroup) => {
    setGroup(chosenGroup);
    setResultA(null);
    setResultB(null);
    setPendingEval(null);
    setSavedRecord(null);
    setWebhookStatus(null);
    setStage('task1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartRandom = () => {
    const randomGroup: ExperimentGroup =
      Math.random() < 0.5 ? 'group1' : 'group2';
    startExperiment(randomGroup);
  };

  const handleResetExperiment = () => {
    setStage('intro');
    setPendingEval(null);
    setResultA(null);
    setResultB(null);
    setSavedRecord(null);
    setWebhookStatus(null);
  };

  const currentVariant: VariantId =
    stage === 'task1'
      ? group === 'group1'
        ? 'A'
        : 'B'
      : group === 'group1'
        ? 'B'
        : 'A';

  const handleVariantComplete = (payload: VariantCompletionPayload) => {
    setPendingEval(payload);
  };

  const handleSubmitRating = async (rating: number) => {
    if (!pendingEval) return;

    const rated: VariantRatedResult = {
      ...pendingEval,
      rating,
      completedAt: new Date().toISOString(),
    };

    const nextResultA = rated.variant === 'A' ? rated : resultA;
    const nextResultB = rated.variant === 'B' ? rated : resultB;

    if (rated.variant === 'A') {
      setResultA(rated);
    } else {
      setResultB(rated);
    }

    setPendingEval(null);

    if (stage === 'task1') {
      setStage('task2');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (stage === 'task2') {
      if (nextResultA && nextResultB) {
        const record = saveLiveExperimentSession(
          group,
          nextResultA,
          nextResultB
        );
        setSavedRecord(record);
        setStage('completed');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const hookRes = await postToWebhookIfConfigured(record);
        setWebhookStatus(hookRes);
      } else {
        setStage('completed');
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* 일반 대시보드 모드에서만 표시: AI 파이프라인 요약 + 발표 시연용 비교 모드 스위치 (피험자 스포일러 방지) */}
      {!isCleanTestMode && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                  <Workflow className="h-3.5 w-3.5" />
                  AI 파이프라인 &amp; 교차 A/B 테스트
                </span>
                <span className="text-xs font-medium text-slate-500">
                  모바일 체험 · 데스크톱 발표 시연 반응형 지원
                </span>
              </div>
              <h2 className="mt-1.5 text-lg font-extrabold text-[#0F172A] sm:text-xl">
                현행 안내문(A안) vs AI 3단계 자가진단 UX(B안) 라이브 실험
              </h2>
            </div>

            {/* 상단 모드 스위치 */}
            <div
              role="tablist"
              aria-label="테스트 모드 전환"
              className="inline-flex w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveViewMode === 'experiment'}
                onClick={() => setViewMode('experiment')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-initial sm:text-sm ${
                  effectiveViewMode === 'experiment'
                    ? 'bg-[#0052A4] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <FlaskConical className="h-4 w-4" />
                <span>실제 실험 참여 모드</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveViewMode === 'compare'}
                onClick={() => setViewMode('compare')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-initial sm:text-sm ${
                  effectiveViewMode === 'compare'
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Columns2 className="h-4 w-4" />
                <span>발표 시연용 한눈에 비교 모드</span>
              </button>
            </div>
          </div>

          {/* AI 파이프라인 3단계 요약 스트립 */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 md:grid-cols-3">
            {AI_PIPELINE_STAGES.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums text-[11px] font-extrabold text-[#0052A4]">
                    PIPELINE {item.step}
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                    {item.sourceTag}
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#0F172A]">
                  {item.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 모드 1: 실제 실험 참여 모드 (교차 실험 설계) */}
      {effectiveViewMode === 'experiment' && (
        <section className="space-y-4">
          {stage === 'intro' && (
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
              {/* 공통 가상 시나리오 미션 카드 */}
              <div className="rounded-2xl border-2 border-[#0052A4]/25 bg-[#0052A4]/[0.04] p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0052A4] text-white">
                    <Target className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-extrabold tracking-tight text-[#0052A4] uppercase">
                    Step 0 · {AB_MISSION_SCENARIO.badge}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed font-semibold text-[#0F172A] sm:text-base">
                  {AB_MISSION_SCENARIO.missionText}
                </p>
              </div>

              {/* 역균형화(Counterbalancing) 분기 버튼 */}
              <div className="mt-6">
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    실험 진행 순서 선택
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    안내받으신 그룹 버튼을 누르거나, 현장 체험 시 빠른 랜덤
                    체험을 눌러 시작해 주세요.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => startExperiment('group1')}
                    className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-[#0052A4] hover:bg-[#0052A4]/[0.03] cursor-pointer"
                  >
                    <div>
                      <span className="inline-flex rounded-md bg-[#0F172A] px-2 py-0.5 text-[11px] font-bold text-white">
                        그룹 1 시작
                      </span>
                      <div className="mt-2.5 text-sm font-extrabold text-[#0F172A]">
                        A안 먼저 → B안 진행
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        기존 안내문 화면을 먼저 본 뒤 개선 화면을 진행합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0052A4] group-hover:translate-x-0.5 transition-transform">
                      <span>그룹 1 시작</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startExperiment('group2')}
                    className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-[#0052A4] hover:bg-[#0052A4]/[0.03] cursor-pointer"
                  >
                    <div>
                      <span className="inline-flex rounded-md bg-[#0052A4] px-2 py-0.5 text-[11px] font-bold text-white">
                        그룹 2 시작
                      </span>
                      <div className="mt-2.5 text-sm font-extrabold text-[#0F172A]">
                        B안 먼저 → A안 진행
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        개선 자가진단 화면을 먼저 본 뒤 기존 화면을 진행합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0052A4] group-hover:translate-x-0.5 transition-transform">
                      <span>그룹 2 시작</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartRandom}
                    className="group flex flex-col justify-between rounded-2xl border-2 border-[#0EA5E9]/40 bg-[#0EA5E9]/[0.05] p-4 text-left transition-all hover:border-[#0052A4] hover:bg-[#0EA5E9]/10 cursor-pointer"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#0EA5E9] px-2 py-0.5 text-[11px] font-bold text-white">
                        <Shuffle className="h-3 w-3" />
                        현장 참여 추천
                      </span>
                      <div className="mt-2.5 text-sm font-extrabold text-[#0F172A]">
                        빠른 랜덤 체험
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        그룹 1 또는 그룹 2 중 무작위 배정으로 즉시 시작합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] group-hover:translate-x-0.5 transition-transform">
                      <span>랜덤 즉시 시작</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {(stage === 'task1' || stage === 'task2') && (
            <div className="mx-auto max-w-2xl space-y-3.5">
              {/* 피험자가 본인 조건을 잊지 않도록 최상단 고정(Sticky) 요약 배너 */}
              <div
                className={`sticky z-30 rounded-2xl border-2 border-[#0052A4] bg-[#0F172A] px-4 py-3 text-white shadow-md ${
                  isCleanTestMode ? 'top-2' : 'top-[76px]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0052A4] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {stage === 'task1' ? '1 / 2단계' : '2 / 2단계'} ·{' '}
                      {currentVariant}안
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#38BDF8]">
                      <Pin className="h-3 w-3" />
                      가상 조건 고정 안내
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetExperiment}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>처음으로</span>
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-snug font-bold text-white sm:text-[13px]">
                  내 가상 조건: 대학가 오피스텔 거주 · 관리비 고지서에 세대
                  전기료 별도 표기 · 10자리 고객번호 모름
                </p>
              </div>

              {/* 현재 과업 화면 */}
              {currentVariant === 'A' ? (
                <Tab2ControlPlanA
                  key={`exp-A-${stage}`}
                  mode="experiment"
                  onComplete={handleVariantComplete}
                />
              ) : (
                <Tab2TreatmentPlanB
                  key={`exp-B-${stage}`}
                  mode="experiment"
                  onComplete={handleVariantComplete}
                />
              )}
            </div>
          )}

          {stage === 'completed' && resultA && resultB && (
            <div className="mx-auto max-w-3xl">
              <Tab2ResultComparison
                group={group}
                resultA={resultA}
                resultB={resultB}
                savedRecord={savedRecord}
                webhookStatus={webhookStatus}
                isCleanTestMode={isCleanTestMode}
                onRestart={handleResetExperiment}
                onSwitchToCompareMode={() => setViewMode('compare')}
                onGoToTab3={onGoToTab3}
                onExitTestMode={onExitTestMode}
              />
            </div>
          )}
        </section>
      )}

      {/* 모드 2: 발표 시연용 한눈에 비교 모드 (좌우 50:50) */}
      {effectiveViewMode === 'compare' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div className="flex items-start gap-2.5">
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#0052A4]" />
              <p className="text-xs leading-relaxed font-medium text-[#0F172A]">
                <strong className="text-[#0052A4]">시연 시나리오:</strong>{' '}
                {AB_MISSION_SCENARIO.missionText.replace('미션: ', '')}
              </p>
            </div>
            <span className="rounded-full bg-[#0F172A] px-3 py-1 text-[11px] font-bold text-white">
              좌우 50:50 동시 인터랙티브 시연
            </span>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            <Tab2ControlPlanA mode="compare" />
            <Tab2TreatmentPlanB mode="compare" />
          </div>
        </section>
      )}

      {/* 과업 완료 후 미니 평가 모달 */}
      <Tab2EvalModal
        payload={pendingEval}
        isSecondTask={stage === 'task2'}
        onSubmitRating={handleSubmitRating}
      />
    </div>
  );
}
