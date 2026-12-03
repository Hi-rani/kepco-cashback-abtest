import { useState } from 'react';
import {
  FlaskConical,
  Columns2,
  Shuffle,
  ArrowRight,
  Target,
  Workflow,
  RotateCcw,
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
  onGoToTab3?: () => void;
}

export function Tab2AiAbTest({ onGoToTab3 }: Tab2AiAbTestProps) {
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

  const startExperiment = (chosenGroup: ExperimentGroup) => {
    setGroup(chosenGroup);
    setResultA(null);
    setResultB(null);
    setPendingEval(null);
    setSavedRecord(null);
    setWebhookStatus(null);
    setStage('task1');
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
    } else if (stage === 'task2') {
      if (nextResultA && nextResultB) {
        const record = saveLiveExperimentSession(
          group,
          nextResultA,
          nextResultB
        );
        setSavedRecord(record);
        setStage('completed');
        const hookRes = await postToWebhookIfConfigured(record);
        setWebhookStatus(hookRes);
      } else {
        setStage('completed');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 상단: AI 파이프라인 요약 + 모드 스위치 */}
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
              aria-selected={viewMode === 'experiment'}
              onClick={() => setViewMode('experiment')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-initial sm:text-sm ${
                viewMode === 'experiment'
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
              aria-selected={viewMode === 'compare'}
              onClick={() => setViewMode('compare')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-initial sm:text-sm ${
                viewMode === 'compare'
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

      {/* 모드 1: 실제 실험 참여 모드 (교차 실험 설계) */}
      {viewMode === 'experiment' && (
        <section className="space-y-5">
          {stage === 'intro' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
              {/* 공통 가상 시나리오 미션 카드 */}
              <div className="rounded-2xl border-2 border-[#0052A4]/25 bg-[#0052A4]/[0.04] p-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052A4] text-white">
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">
                      학습 효과 통제를 위한 실험 순서 선택 (역균형화 설계)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      사전 테스트(N=10)는 그룹 1·2를 균등 배분하고, 현장
                      청중은 빠른 랜덤 체험을 권장합니다.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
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
                        기존 한전 안내문(Control)을 먼저 탐색한 뒤 AI 자가진단
                        UX(Treatment)를 체험합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0052A4] group-hover:translate-x-0.5 transition-transform">
                      <span>그룹 1로 시작하기</span>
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
                        AI 자가진단 UX(Treatment)를 먼저 체험한 뒤 기존 한전
                        안내문(Control)을 비교합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0052A4] group-hover:translate-x-0.5 transition-transform">
                      <span>그룹 2로 시작하기</span>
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
                        현장 평가단 추천
                      </span>
                      <div className="mt-2.5 text-sm font-extrabold text-[#0F172A]">
                        빠른 랜덤 체험
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        그룹 1 또는 그룹 2 중 하나를 무작위 자동 배정하여 즉시
                        과업을 시작합니다.
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] group-hover:translate-x-0.5 transition-transform">
                      <span>랜덤 순서로 즉시 시작</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {(stage === 'task1' || stage === 'task2') && (
            <div className="space-y-4">
              {/* 진행 상태 & 상시 미션 리마인더 바 */}
              <div className="rounded-2xl border border-[#0052A4]/25 bg-white p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0052A4] px-2.5 py-1 text-xs font-bold text-white">
                      {stage === 'task1'
                        ? '1 / 2단계 과업 진행 중'
                        : '2 / 2단계 과업 진행 중'}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {group === 'group1'
                        ? '그룹 1 (A안 → B안)'
                        : '그룹 2 (B안 → A안)'}{' '}
                      · 현재 화면:{' '}
                      <strong className="text-[#0F172A]">
                        {currentVariant}안
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetExperiment}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>처음으로</span>
                  </button>
                </div>
                <p className="mt-2.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed font-medium text-[#0F172A]">
                  <strong className="text-[#0052A4]">미션 리마인더:</strong>{' '}
                  {AB_MISSION_SCENARIO.missionText.replace('미션: ', '')}
                </p>
              </div>

              {/* 현재 과업 화면 (모바일 1열 최적화 폭) */}
              <div className="mx-auto max-w-2xl">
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
            </div>
          )}

          {stage === 'completed' && resultA && resultB && (
            <Tab2ResultComparison
              group={group}
              resultA={resultA}
              resultB={resultB}
              savedRecord={savedRecord}
              webhookStatus={webhookStatus}
              onRestart={handleResetExperiment}
              onSwitchToCompareMode={() => setViewMode('compare')}
              onGoToTab3={onGoToTab3}
            />
          )}
        </section>
      )}

      {/* 모드 2: 발표 시연용 한눈에 비교 모드 (좌우 50:50) */}
      {viewMode === 'compare' && (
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
