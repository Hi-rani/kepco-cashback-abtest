import {
  X,
  Database,
  GitBranch,
  Calculator,
  CheckCircle2,
  FileCode2,
} from 'lucide-react';
import { DATA_PIPELINE_VERIFICATION } from '../data/analysisData';

interface DataPipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DataPipelineModal({ isOpen, onClose }: DataPipelineModalProps) {
  if (!isOpen) return null;

  const { stage1Firecrawl, stage2AiAgent, stage3Kaggle } =
    DATA_PIPELINE_VERIFICATION;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pipeline-modal-title"
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-[11px] font-bold text-[#0052A4]">
              데이터 수집 · 전처리 · AI 구조화 검증
            </span>
            <h2
              id="pipeline-modal-title"
              className="mt-1 text-base font-extrabold text-[#0F172A] sm:text-lg"
            >
              3단계 실증 데이터 &amp; AI 파이프라인 아키텍처
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
            aria-label="근거 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 본문 3단계 */}
        <div className="space-y-5 p-5 sm:p-6">
          {/* Stage 1: Firecrawl */}
          <section className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052A4] text-white">
                <Database className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {stage1Firecrawl.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {stage1Firecrawl.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-[#0F172A] p-3.5 text-slate-100">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#38BDF8]">
                <FileCode2 className="h-3.5 w-3.5" />
                <span>Firecrawl 정제 마크다운 수집 원문 샘플</span>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-200">
                {stage1Firecrawl.rawMarkdownSample}
              </pre>
            </div>

            <ul className="mt-3 space-y-1.5">
              {stage1Firecrawl.preprocessingSteps.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2 text-xs text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0052A4]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Stage 2: AI Agent Decision Tree */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0EA5E9] text-white">
                <GitBranch className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {stage2AiAgent.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {stage2AiAgent.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {stage2AiAgent.decisionTreeNodes.map((item, idx) => (
                <div
                  key={item.node}
                  className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded bg-[#0052A4]/10 px-2 py-0.5 text-[11px] font-extrabold text-[#0052A4]">
                      STEP {idx + 1} · {item.node}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A]">
                      {item.question}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    ↳ {item.branchRule}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Stage 3: Kaggle Mapping Formula */}
          <section className="rounded-2xl border border-[#10B981]/30 bg-[#10B981]/[0.05] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10B981] text-white">
                <Calculator className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {stage3Kaggle.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {stage3Kaggle.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] ring-1 ring-slate-200">
              {stage3Kaggle.distributionSummary}
            </div>

            <div className="mt-3 space-y-1.5 rounded-xl bg-white p-3.5 ring-1 ring-slate-200">
              {stage3Kaggle.formulaLines.map((line) => (
                <div
                  key={line}
                  className="tabular-nums font-mono text-[11px] font-semibold text-[#0F172A]"
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl bg-[#0F172A] px-3.5 py-2.5 text-xs font-semibold text-[#34D399]">
              {stage3Kaggle.exampleResult}
            </div>
          </section>
        </div>

        <div className="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-3.5 text-right sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            대시보드로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
