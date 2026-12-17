import { Target } from 'lucide-react';
import { Tab2ControlPlanA } from '../tab2/Tab2ControlPlanA';
import { Tab2TreatmentPlanB } from '../tab2/Tab2TreatmentPlanB';

export function Slide4AbCompare() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {/* 상단 헤드라인 + 시나리오 배너 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-md bg-[#0052A4]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0052A4]">
            SLIDE 4 · 라이브 A/B 비교 체험장 (50:50 시연)
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
            현행 약관(A안) vs AI 3-Step 자가진단 UX(B안) 실시간 비교
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#0052A4]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-xs">
          <Target className="h-4 w-4 shrink-0 text-[#0052A4]" />
          <span>
            가상 조건: 대학가 오피스텔 · 관리비 세대 전기료 별도 표기 · 고객번호
            모름
          </span>
        </div>
      </div>

      {/* 좌우 50:50 분할 (내부 카드 스크롤 허용, 슬라이드 전체 무스크롤 유지) */}
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-5">
        <div className="min-h-0 overflow-y-auto pr-1">
          <Tab2ControlPlanA mode="compare" />
        </div>
        <div className="min-h-0 overflow-y-auto pr-1">
          <Tab2TreatmentPlanB mode="compare" />
        </div>
      </div>
    </div>
  );
}
