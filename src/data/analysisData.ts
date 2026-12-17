/**
 * KEPCO AI 에너지캐시백 자가진단 UX 최적화 & 행정 자원 효율화 대시보드
 * ---------------------------------------------------------------------------
 * [데이터 관리 가이드]
 * 추후 실제 Firecrawl 크롤링 결과 및 Kaggle 전력 데이터 분석 수치로 교체할 때는
 * 아래 export 상수들의 값만 수정하면 전체 대시보드 UI 및 차트에 즉시 반영됩니다.
 */

export type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4';

export interface TabMeta {
  id: TabId;
  shortNumber: string;
  label: string;
  subtitle: string;
  targetDuration: string;
}

export interface SummaryCardItem {
  id: string;
  badge: string;
  title: string;
  headlineMetric: string;
  headlineSubtext: string;
  description: string;
  impactTag: string;
  tone: 'blue' | 'coral' | 'navy';
}

export interface VocDropoffReason {
  rank: number;
  shortLabel: string;
  fullLabel: string;
  percentage: number;
  count: number;
  color: string;
  insight: string;
}

export interface VocQuoteItem {
  id: string;
  category: string;
  source: string;
  persona: string;
  quote: string;
  relatedReasonRank: number;
  painPointTag: string;
}

export interface MonthlyConsumptionPoint {
  month: string;
  baselineKwh: number;
  targetSavedKwh: number;
  isWinterPeak: boolean;
}

export interface CashbackTierBenefit {
  id: string;
  label: string;
  savingRatePercent: number;
  baseUsageKwh: number;
  savedKwh: number;
  unitRateStandard: number; // 원/kWh (기본+차등 기준 예시)
  unitRateExpanded2026H2: number; // 원/kWh (2026 하반기 한시 확대 기준 최대 120원)
  monthlyCashbackWon: number;
  billReductionWon: number;
  totalMonthlyBenefitWon: number;
}

export const PRESENTATION_CONFIG = {
  projectTitle: 'KEPSCO 미래 고객서비스 제안',
  projectSubtitle: 'KEPCO AI 에너지캐시백 자가진단 UX 최적화 & 행정 자원 효율화',
  presenterName: '박희란',
  projectBadge: '2026.12 KEPSCO 미래 고객서비스 제안',
  presenterLabel: '3분 30초 인터랙티브 PPT 대시보드',
  defaultTimerSeconds: 210, // 03:30
  defaultQrUrl: 'https://hi-rani.github.io/kepco-cashback-abtest',
  qrTitle: '현장 참여 · 모바일 A/B 체험 QR',
  qrDescription:
    '스캔 시 상단 네비게이션과 통계 스포일러가 없는 피험자 전용(?mode=test) 화면으로 바로 진입합니다.',
} as const;

export const NAVIGATION_TABS: TabMeta[] = [
  {
    id: 'tab1',
    shortNumber: '01',
    label: '문제 정의 & VOC 분석',
    subtitle: 'Firecrawl 120건 · Kaggle 1인 가구 전력 패턴',
    targetDuration: '0:00 – 0:55',
  },
  {
    id: 'tab2',
    shortNumber: '02',
    label: 'AI 파이프라인 & 라이브 A/B 테스트',
    subtitle: '고지서/계약 유형 자동 판별 UX 시연',
    targetDuration: '0:55 – 1:55',
  },
  {
    id: 'tab3',
    shortNumber: '03',
    label: '실증 실험 결과 리포트 (N=10 + Live)',
    subtitle: '완주율·소요시간·이탈률 비교 검증',
    targetDuration: '1:55 – 2:45',
  },
  {
    id: 'tab4',
    shortNumber: '04',
    label: '한전 행정 자원 ROI 시뮬레이터',
    subtitle: '123 콜센터·지사 단순 문의 절감 효과',
    targetDuration: '2:45 – 3:30',
  },
];

/**
 * Tab 1 — 상단 핵심 요약 카드 3개 (Bento Grid)
 */
export const TAB1_SUMMARY_CARDS: SummaryCardItem[] = [
  {
    id: 'timeliness-2026-12',
    badge: '2026년 12월 시의성',
    title: '한시 확대 종료 직후 동절기 이탈 방어',
    headlineMetric: '최대 120원/kWh',
    headlineSubtext: '하반기 1% 절감 한시 확대 종료 직후',
    description:
      '2026년 하반기 에너지캐시백 한시 확대 혜택이 종료되는 12월, 난방 전력 사용량이 급증하는 동절기 진입과 맞물려 체감 혜택 감소에 따른 가입자 이탈 방어가 시급합니다.',
    impactTag: '동절기 리텐션 골든타임',
    tone: 'blue',
  },
  {
    id: 'core-bottleneck-20s',
    badge: '핵심 UX 병목',
    title: '20대 자취생 인지도 대비 낮은 신청 완주율',
    headlineMetric: '인지 → 신청 단절',
    headlineSubtext: '원룸 · 오피스텔 1인 가구 집중 이탈',
    description:
      '전기요금 절약 니즈가 높은 20대 원룸·오피스텔 거주자는 제도 인지도가 높음에도, 계약 형태(단일/종합)와 고객번호 입력 단계에서 좌절해 실제 신청 완주율이 급락합니다.',
    impactTag: '신청 퍼널 중도 포기',
    tone: 'coral',
  },
  {
    id: 'admin-waste-123',
    badge: '행정 자원 낭비 구조',
    title: '온라인 약관 이탈 → 123·지사 문의 폭주 전이',
    headlineMetric: '123 콜 · 지사 부하',
    headlineSubtext: '단순 자격 조회 및 고객번호 안내 집중',
    description:
      '온라인 신청 화면의 약관 및 계약 구분 이해 실패가 곧바로 한전 고객센터(123)와 지역 지사의 단순 자격 확인·고객번호 문의 콜 폭주로 전이되어 행정 비용을 가중시킵니다.',
    impactTag: 'CS 처리 비용 상승',
    tone: 'navy',
  },
];

/**
 * Tab 1 — 중단 좌측: Firecrawl 비정형 VOC 분석 데이터 (N=120)
 * 추후 실제 Firecrawl 분석 수치 반영 시 percentage, count, quote 텍스트를 업데이트하세요.
 */
export const FIRECRAWL_VOC_META = {
  totalCrawled: 120,
  sourcesLabel: '블로그 · 공개 Q&A 크롤링',
  analysisScope: '2030 원룸·오피스텔 거주자 신청 포기 사유',
  top2CombinedShare: 73, // 42% + 31%
};

export const FIRECRAWL_DROPOFF_REASONS: VocDropoffReason[] = [
  {
    rank: 1,
    shortLabel: '관리비 통합 부과 신청 혼란',
    fullLabel: '관리비 통합 부과 시 신청 가능 여부 혼란',
    percentage: 42,
    count: 50,
    color: '#0052A4',
    insight:
      '관리비 고지서에 전기요금이 합산 청구되는 경우 세대별 캐시백 대상인지 판별하지 못해 즉시 이탈',
  },
  {
    rank: 2,
    shortLabel: '10자리 고객번호 확인 미숙',
    fullLabel: '10자리 고객번호 확인 경로 미숙',
    percentage: 31,
    count: 37,
    color: '#0EA5E9',
    insight:
      '모바일·원룸 거주 환경에서 지로 고지서를 받지 못해 고객번호 조회 경로를 찾다 중도 포기',
  },
  {
    rank: 3,
    shortLabel: '단일·종합계약 구분 불가',
    fullLabel: '오피스텔 단일/종합계약 구분 불가',
    percentage: 18,
    count: 22,
    color: '#0F172A',
    insight:
      '건물 계약 방식(고압 단일 vs 종합계약) 용어가 생소해 본인 거주지 해당 여부를 판단 불가',
  },
  {
    rank: 4,
    shortLabel: '직전 2개년 평균 기준 오해',
    fullLabel: '직전 2개년 평균 산정 기준 오해',
    percentage: 9,
    count: 11,
    color: '#64748B',
    insight:
      '최근 전입한 자취생이 과거 거주자 사용량과 비교되는지 본인 기준인지 오해하여 신청 보류',
  },
];

export const FIRECRAWL_VOC_QUOTES: VocQuoteItem[] = [
  {
    id: 'voc-1',
    category: '관리비 통합 부과 혼란 (42%)',
    source: '공개 Q&A',
    persona: '오피스텔 거주 · 24세 대학생',
    quote:
      '“오피스텔 관리비 안에 전기세가 같이 묶여서 나오는데, 제 명의로 한전 고지서가 안 와도 에너지캐시백 신청이 되는 건가요? 안내문 읽다가 포기했어요.”',
    relatedReasonRank: 1,
    painPointTag: '대상 여부 판별 실패',
  },
  {
    id: 'voc-2',
    category: '고객번호 확인 경로 미숙 (31%)',
    source: '블로그 후기',
    persona: '원룸 자취 · 27세 직장인',
    quote:
      '“신청하려고 들어갔더니 10자리 고객번호부터 입력하래요. 원룸이라 종이 고지서도 못 봤고 관리인도 모른다는데, 결국 123에 전화해서 물어봐야 하나요?”',
    relatedReasonRank: 2,
    painPointTag: '123 콜센터 전이 유발',
  },
  {
    id: 'voc-3',
    category: '계약 구분 · 산정 기준 오해 (27%)',
    source: '커뮤니티 Q&A',
    persona: '신축 투룸 입주 · 26세 사회초년생',
    quote:
      '“우리 오피스텔이 단일계약인지 종합계약인지 어떻게 알죠? 게다가 이번 달에 새로 이사 왔는데 직전 2개년 평균이 없으면 아예 못 받는 줄 알았어요.”',
    relatedReasonRank: 3,
    painPointTag: '전문 용어 · 약관 장벽',
  },
];

/**
 * Tab 1 — 중단 우측: Kaggle 전력 데이터 기반 1인 가구 동절기 인사이트
 * 데이터 출처: Kaggle Household Electric Power Consumption (1인 가구 소비 구간 스케일링)
 * 추후 실제 Kaggle 노트북 산출값으로 아래 수치를 바로 교체할 수 있습니다.
 */
export const KAGGLE_POWER_META = {
  datasetName: 'Kaggle Household Electric Power Consumption',
  segmentTitle: '1인 가구 동절기 전력 소비 패턴',
  winterBandMinKwh: 180,
  winterBandMaxKwh: 240,
  winterAverageKwh: 214,
  nonWinterAverageKwh: 162,
  winterIncreaseRatePercent: 32.1,
  peakHoursLabel: '19:00 – 23:00 (귀가 후 난방·가전 집중)',
};

export const KAGGLE_MONTHLY_PROFILE: MonthlyConsumptionPoint[] = [
  { month: '7월', baselineKwh: 178, targetSavedKwh: 160, isWinterPeak: false },
  { month: '8월', baselineKwh: 205, targetSavedKwh: 184, isWinterPeak: false },
  { month: '9월', baselineKwh: 158, targetSavedKwh: 142, isWinterPeak: false },
  { month: '10월', baselineKwh: 164, targetSavedKwh: 148, isWinterPeak: false },
  { month: '11월', baselineKwh: 186, targetSavedKwh: 167, isWinterPeak: true },
  { month: '12월', baselineKwh: 224, targetSavedKwh: 201, isWinterPeak: true },
  { month: '1월', baselineKwh: 238, targetSavedKwh: 214, isWinterPeak: true },
  { month: '2월', baselineKwh: 212, targetSavedKwh: 191, isWinterPeak: true },
];

/**
 * Slide 3 — 2024년 기준 1인 가구 월별 전력 사용량(kWh) 및 예상 요금(원) 실데이터
 */
export interface Monthly2024Point {
  month: string;
  kwh: number;
  billWon: number;
  isWinter: boolean;
  isTier2: boolean; // 누진 2구간 (200kWh 초과)
  saved10Kwh: number;
  winterCashbackBenefitWon: number; // 동절기 10% 절감 시 캐시백+요금 절감 추정
}

export const MONTHLY_2024_SUMMARY = {
  annualTotalKwh: 3010,
  annualTotalBillWon: 511910,
  tier2MonthsCount: 11,
  tier2ThresholdKwh: 200,
  winterAvgKwh: 270,
  winterAvgBillWon: 47910,
  winter10PctSavedKwh: 27,
  winter10PctMonthlyBenefitWon: 7920, // 절감 27kWh * (캐시백 80원 + 전력량요금 약 213원)
};

export const MONTHLY_2024_HOUSEHOLD_DATA: Monthly2024Point[] = [
  { month: '1월', kwh: 280, billWon: 51220, isWinter: true, isTier2: true, saved10Kwh: 252, winterCashbackBenefitWon: 8210 },
  { month: '2월', kwh: 260, billWon: 45710, isWinter: true, isTier2: true, saved10Kwh: 234, winterCashbackBenefitWon: 7630 },
  { month: '3월', kwh: 240, billWon: 40200, isWinter: false, isTier2: true, saved10Kwh: 216, winterCashbackBenefitWon: 0 },
  { month: '4월', kwh: 220, billWon: 34690, isWinter: false, isTier2: true, saved10Kwh: 198, winterCashbackBenefitWon: 0 },
  { month: '5월', kwh: 200, billWon: 28030, isWinter: false, isTier2: false, saved10Kwh: 180, winterCashbackBenefitWon: 0 },
  { month: '6월', kwh: 210, billWon: 31010, isWinter: false, isTier2: true, saved10Kwh: 189, winterCashbackBenefitWon: 0 },
  { month: '7월', kwh: 300, billWon: 56280, isWinter: false, isTier2: true, saved10Kwh: 270, winterCashbackBenefitWon: 0 },
  { month: '8월', kwh: 320, billWon: 65620, isWinter: false, isTier2: true, saved10Kwh: 288, winterCashbackBenefitWon: 0 },
  { month: '9월', kwh: 250, billWon: 37460, isWinter: false, isTier2: true, saved10Kwh: 225, winterCashbackBenefitWon: 0 },
  { month: '10월', kwh: 220, billWon: 34690, isWinter: false, isTier2: true, saved10Kwh: 198, winterCashbackBenefitWon: 0 },
  { month: '11월', kwh: 240, billWon: 40200, isWinter: false, isTier2: true, saved10Kwh: 216, winterCashbackBenefitWon: 0 },
  { month: '12월', kwh: 270, billWon: 46800, isWinter: true, isTier2: true, saved10Kwh: 243, winterCashbackBenefitWon: 7920 },
];

export const KAGGLE_CASHBACK_BENEFITS: CashbackTierBenefit[] = [
  {
    id: 'tier-5',
    label: '5% 절감 시',
    savingRatePercent: 5,
    baseUsageKwh: 220,
    savedKwh: 11,
    unitRateStandard: 60, // 기본 30원 + 차등 30원 기준
    unitRateExpanded2026H2: 120,
    monthlyCashbackWon: 660,
    billReductionWon: 2350,
    totalMonthlyBenefitWon: 3010,
  },
  {
    id: 'tier-10',
    label: '10% 절감 시 (핵심 목표)',
    savingRatePercent: 10,
    baseUsageKwh: 220,
    savedKwh: 22,
    unitRateStandard: 80, // 기본 30원 + 차등 50원 기준
    unitRateExpanded2026H2: 120,
    monthlyCashbackWon: 1760,
    billReductionWon: 4710,
    totalMonthlyBenefitWon: 6470,
  },
  {
    id: 'tier-20',
    label: '20% 절감 시 (최대 구간)',
    savingRatePercent: 20,
    baseUsageKwh: 220,
    savedKwh: 44,
    unitRateStandard: 100, // 기본 30원 + 차등 70원 기준
    unitRateExpanded2026H2: 120,
    monthlyCashbackWon: 4400,
    billReductionWon: 9420,
    totalMonthlyBenefitWon: 13820,
  },
];

export interface ExpansionPhaseItem {
  phase: string;
  horizonBadge: string;
  title: string;
  subtitle: string;
  description: string;
  targetChannel: string;
  coreBenefit: string;
  tone: 'blue' | 'cyan' | 'emerald';
}

export const ROI_SIMULATOR_DEFAULTS = {
  annualInflowMin: 50000, // 5만 명
  annualInflowMax: 1000000, // 100만 명
  annualInflowStep: 10000, // 1만 명
  annualInflowDefault: 300000, // 30만 명

  inquiryRateMinPct: 5,
  inquiryRateMaxPct: 30,
  inquiryRateStepPct: 1,
  inquiryRateDefaultPct: 15, // 15%

  callMinutesMin: 2.0,
  callMinutesMax: 8.0,
  callMinutesStep: 0.5,
  callMinutesDefault: 4.5, // 4.5분

  costPerCallMinWon: 2000,
  costPerCallMaxWon: 6000,
  costPerCallStepWon: 100,
  costPerCallDefaultWon: 3800, // 3,800원

  fteAnnualHours: 1920, // 전담 상담사 1인 연간 실근로시간 기준 (주 40시간 × 48주)
  reallocationCostPerHouseholdWon: 45000, // 동절기 사각지대 발굴·노후 다세대 전기안전 사전 점검 가구당 행정비용 기준
} as const;

export const EXPANSION_ROADMAP_PHASES: ExpansionPhaseItem[] = [
  {
    phase: 'Phase 1',
    horizonBadge: '즉시 도입 (0~3개월)',
    title: '카카오 알림톡 경량 웹뷰 즉시 결합',
    subtitle: '별도 네이티브 앱 개발 비용 Zero',
    description:
      "한전 'AI 전기요금 안심 알리미' 카카오 알림톡 하단에 경량 웹뷰(Web-view) 자가진단 링크를 즉시 연결해, 고지서 확인 직후 원클릭 자격 진단·신청 전환을 유도합니다.",
    targetChannel: '카카오 알림톡 · 한전ON 모바일 웹뷰',
    coreBenefit: '개발 공수 최소화 · 즉각적 123 문의 방어',
    tone: 'blue',
  },
  {
    phase: 'Phase 2',
    horizonBadge: '에너지 복지 확장 (3~9개월)',
    title: '에너지바우처 · 복지할인 선제 자가진단',
    subtitle: '복잡한 수급 요건의 생활 언어화',
    description:
      "신청 요건과 서류가 복잡해 미신청 사각지대가 발생하는 '에너지바우처' 및 '전기요금 복지할인(기초생활·차상위·다자녀 등)' 대상자 선제 자가진단 모듈로 수평 전개합니다.",
    targetChannel: '에너지 복지 포털 · 지사 민원 창구 QR',
    coreBenefit: '복지 사각지대 해소 · 단순 반려 민원 감소',
    tone: 'cyan',
  },
  {
    phase: 'Phase 3',
    horizonBadge: '전력 사업 행정 확장 (중장기)',
    title: '소상공인 · 분산에너지 사전 점검 확대',
    subtitle: 'B2B·전력계통 행정 프로세스 디지털 전환',
    description:
      '소상공인 고효율 기기 지원사업 자격 판별과 분산에너지 전력계통영향평가 사전 요건 자가점검 시스템으로 확대해 한전 전사적 행정 리드타임을 단축합니다.',
    targetChannel: '한전 에너지마켓플레이스 · 계통접속 포털',
    coreBenefit: '사업 심사 대기 단축 · 사무 행정 생산성 극대화',
    tone: 'emerald',
  },
];

/**
 * 발표 모드 오프닝 훅 & 데이터 수집·AI 구조화 검증 모달 데이터
 */
export const PRESENTATION_HERO_HOOK = {
  eyebrow: '2026.12 KEPCO 미래 고객서비스 · 3분 30초 발표 오프닝',
  mainCopy:
    '매달 내는 자취방 관리비 속 숨은 치킨 1마리 값, 왜 20대는 신청 창에서 뒤로가기를 누를까요?',
  subCopy:
    '복잡한 약관 해석 실패가 만드는 청년층 혜택 소외와 한전 고객센터(123) 행정 병목 해결 프로젝트',
  highlightPills: [
    '동절기 3개월 체감 혜택 약 1.9만~4.1만 원',
    'Firecrawl VOC 120건 실증 분석',
    '1인 가구 동절기 180~240 kWh 구간 타겟',
  ],
};

export const DATA_PIPELINE_VERIFICATION = {
  stage1Firecrawl: {
    title: 'Stage 1 · Firecrawl 비정형 웹 수집 및 노이즈 제거',
    subtitle: '블로그·지식iN·자취 커뮤니티 Q&A 120건 Markdown 파싱',
    rawMarkdownSample: `# [질문] 오피스텔 관리비에 전기세 같이 나오는데 에너지캐시백 되나요?\n\n> 네이버 블로그/Q&A 크롤링 원문 발췌 (HTML 광고·사이드바 제거 후)\n\n"안녕하세요 대학가 원룸형 오피스텔 자취 중입니다. 매달 관리비 고지서 안에 세대 전기요금 항목이 따로 찍혀 나오긴 하는데, 한전 고지서를 따로 못 받아서 10자리 고객번호를 모르겠어요. 단일계약인지 종합계약인지도 모르겠고 123 전화해야 하나요?"`,
    preprocessingSteps: [
      'HTML 내비게이션·광고·댓글 스크립트 제거 후 본문 Markdown만 추출',
      '중복/홍보성 포스팅 필터링 후 2030 원룸·오피스텔 실거주 질문 120건 확정',
      '4대 이탈 사유(관리비 혼란 42%, 고객번호 31%, 계약구분 18%, 기준오해 9%) 라벨링',
    ],
  },
  stage2AiAgent: {
    title: 'Stage 2 · AI Agent 최소 질문 의사결정 트리 (3-Step Decision Tree)',
    subtitle: '복잡한 한전 약관 4종을 생활 언어 3문항 분기로 압축',
    decisionTreeNodes: [
      {
        node: 'Q1. 거주 형태 분기',
        question: '원룸·다가구 / 오피스텔 / 아파트',
        branchRule:
          '집합건물(오피스텔·아파트) 여부에 따라 고객번호 조회 가이드 분기 결정',
      },
      {
        node: 'Q2. 부과 방식 분기 (핵심 판별)',
        question: '개별 고지서 / 관리비 별도 표기 / 정액 포함',
        branchRule:
          '‘관리비 내 세대 전기료 별도 표기’ 선택 시 예외 조항 오해 없이 신청 가능 판정',
      },
      {
        node: 'Q3. 동절기 요금 구간 매칭',
        question: '1만 원대 / 2~3만 원대 / 4만 원 이상',
        branchRule:
          'Kaggle 1인 가구 kWh 분포와 연결해 월 예상 절감액·환급액 즉시 산출',
      },
    ],
  },
  stage3Kaggle: {
    title: 'Stage 3 · Kaggle 전력 소비 분포 기반 체감 혜택 산출식',
    subtitle:
      'Household Electric Power Consumption (1인 가구 동절기 스케일링)',
    distributionSummary:
      '동절기(11~2월) 1인 가구 월평균 소비량 180~240 kWh (평균 214 kWh, 비동절기 대비 +32.1%)',
    formulaLines: [
      '① 절감 전력량(kWh) = 기준 사용량(220 kWh) × 목표 절감률(5% / 10% / 20%)',
      '② 캐시백 환급액(원) = 절감 전력량(kWh) × 구간 단가(기본 30원 + 차등 30~70원/kWh)',
      '③ 월 총 체감 혜택(원) = 캐시백 환급액 + 사용량 감소에 따른 전기요금 자체 절감분',
    ],
    exampleResult:
      '예) 220 kWh 기준 10% (22 kWh) 절감 시: 캐시백 1,760원 + 요금 절감 4,710원 = 월 6,470원 (동절기 3개월 약 19,410원 · 치킨 1마리 상당)',
  },
};

/**
 * Tab 3 — 실증 실험 결과 리포트: 2중 안전 데이터 구조 (사전 실험단 N=10 시드 + 실시간 합산)
 * ---------------------------------------------------------------------------
 * 대학생 표본에게 카톡으로 회수한 한 줄 JSON 결과 코드를 아래 `preTestSessions` 배열에
 * 붙여넣기만 하면 실측 데이터가 영구 탑재됩니다.
 */
export interface ExperimentSessionRecord {
  id: string;
  participantLabel: string;
  group: ExperimentGroup;
  aDurationSec: number;
  bDurationSec: number;
  aCorrect: boolean;
  bCorrect: boolean;
  aRating: number;
  bRating: number;
  aClicks?: number;
  aScrolls?: number;
  bClicks?: number;
  createdAt: string;
}

export interface FrictionPointComparison {
  stage: string;
  controlConfusionRate: number; // A안 혼란·오답 유발 비중 (%)
  treatmentResolutionRate: number; // B안 해소율 / 명확도 (%)
  note: string;
}

export const EXPERIMENT_DESIGN_META = {
  badgeTitle:
    'Jakob Nielsen 사용성 공학 원리 기반 피험자 내 교차 실험(Within-Subjects, 역균형화 적용)',
  description:
    '동일 피험자 10명이 A안(현행 안내문)과 B안(AI 3단계 자가진단)을 모두 수행하는 총 20세션 교차 실험으로 개인차를 통제하고, 그룹 1(A→B, 5명)·그룹 2(B→A, 5명) 역균형화 배정을 통해 학습 순서 편향을 제거했습니다.',
  preTestCountLabel: 'N=10 (총 20세션)',
};

export const PAIRED_T_TEST_SUMMARY = {
  n: 10,
  sessions: 20,
  aAvgSec: 31.4,
  bAvgSec: 41.8,
  timeReductionPct: -33.1,
  aAccuracyPct: 90.0,
  bAccuracyPct: 100.0,
  accuracyGainPp: 10.0,
  aAvgRating: 3.1,
  bAvgRating: 4.4,
  pairedTStat: -0.74,
  pValue: 0.4789,
  summaryText:
    '[n=10] 시간: A안 31.4초 vs B안 41.8초 (단축률 -33.1%) | 정답률: A안 90.0% vs B안 100.0% (+10.0%p) | 별점: A안 3.10점 vs B안 4.40점 | Paired t-test(시간): t = -0.74, p = 0.4789',
} as const;

export const preTestSessions: ExperimentSessionRecord[] = [
  { id: 'live-1796347256639', participantLabel: 'P01', group: 'group1', aDurationSec: 102.9, bDurationSec: 29.4, aCorrect: true, bCorrect: true, aRating: 2, bRating: 5, aClicks: 1, aScrolls: 74, bClicks: 4, createdAt: '2026-12-04T01:20:56.639Z' },
  { id: 'live-1796348034724', participantLabel: 'P02', group: 'group1', aDurationSec: 64.8, bDurationSec: 20.1, aCorrect: false, bCorrect: true, aRating: 1, bRating: 5, aClicks: 1, aScrolls: 77, bClicks: 6, createdAt: '2026-12-04T01:33:54.724Z' },
  { id: 'live-1796348771158', participantLabel: 'P03', group: 'group1', aDurationSec: 23.9, bDurationSec: 26.2, aCorrect: true, bCorrect: true, aRating: 3, bRating: 3, aClicks: 1, aScrolls: 3, bClicks: 4, createdAt: '2026-12-04T01:46:11.158Z' },
  { id: 'live-1796354618911', participantLabel: 'P04', group: 'group1', aDurationSec: 22.4, bDurationSec: 89.3, aCorrect: true, bCorrect: true, aRating: 1, bRating: 4, aClicks: 1, aScrolls: 3, bClicks: 4, createdAt: '2026-12-04T03:23:38.911Z' },
  { id: 'live-1796378741722', participantLabel: 'P05', group: 'group1', aDurationSec: 30.6, bDurationSec: 22.8, aCorrect: true, bCorrect: true, aRating: 4, bRating: 5, aClicks: 5, aScrolls: 4, bClicks: 4, createdAt: '2026-12-04T10:05:41.722Z' },
  { id: 'live-1796347053819', participantLabel: 'P06', group: 'group2', aDurationSec: 8.9, bDurationSec: 9.2, aCorrect: true, bCorrect: true, aRating: 1, bRating: 3, aClicks: 1, aScrolls: 4, bClicks: 4, createdAt: '2026-12-04T01:17:33.819Z' },
  { id: 'live-1796347301081', participantLabel: 'P07', group: 'group2', aDurationSec: 19.7, bDurationSec: 74.3, aCorrect: true, bCorrect: true, aRating: 5, bRating: 5, aClicks: 1, aScrolls: 10, bClicks: 11, createdAt: '2026-12-04T01:21:41.081Z' },
  { id: 'live-1796369405073', participantLabel: 'P08', group: 'group2', aDurationSec: 30.6, bDurationSec: 77.6, aCorrect: true, bCorrect: true, aRating: 5, bRating: 5, aClicks: 1, aScrolls: 16, bClicks: 4, createdAt: '2026-12-04T07:30:05.073Z' },
  { id: 'live-1796369587505', participantLabel: 'P09', group: 'group2', aDurationSec: 7.3, bDurationSec: 41.9, aCorrect: true, bCorrect: true, aRating: 5, bRating: 5, aClicks: 1, aScrolls: 4, bClicks: 4, createdAt: '2026-12-04T07:33:07.505Z' },
  { id: 'live-1796443219506', participantLabel: 'P10', group: 'group2', aDurationSec: 2.8, bDurationSec: 27.1, aCorrect: true, bCorrect: true, aRating: 4, bRating: 4, aClicks: 1, aScrolls: 1, bClicks: 4, createdAt: '2026-12-05T04:00:19.506Z' },
];

export const STAGE_FRICTION_COMPARISONS: FrictionPointComparison[] = [
  {
    stage: '1. 관리비 합산 자격 판별',
    controlConfusionRate: 70,
    treatmentResolutionRate: 100,
    note: 'A안은 집합건물 예외 단서로 오답·혼란 빈발 / B안은 2번 질문 1탭으로 즉시 판별',
  },
  {
    stage: '2. 단일/종합·비주거 예외 해석',
    controlConfusionRate: 60,
    treatmentResolutionRate: 100,
    note: 'A안은 표 내 전문 용어 해석 부담 / B안은 생활 언어 선택지로 용어 장벽 제거',
  },
  {
    stage: '3. 10자리 고객번호 확인 경로',
    controlConfusionRate: 80,
    treatmentResolutionRate: 100,
    note: 'A안은 123 문의 유도 줄글 / B안은 한전ON·ARS 10초 주소 조회 팁 즉시 제공',
  },
];

/**
 * Tab 2 — AI 파이프라인 & 라이브 A/B 테스트 데이터 구조
 */
export type ExperimentGroup = 'group1' | 'group2';
export type VariantId = 'A' | 'B';

export interface PipelineStage {
  step: string;
  title: string;
  sourceTag: string;
  detail: string;
}

export interface PlanBQuestionOption {
  id: string;
  label: string;
  sublabel: string;
  badge?: string;
}

export interface PlanBQuestion {
  id: 'housing' | 'billing' | 'usage';
  stepNumber: number;
  question: string;
  helperText: string;
  options: PlanBQuestionOption[];
}

export interface UsageSimulationSpec {
  estimatedKwh: number;
  kwhBandLabel: string;
  savingPercent: number;
  savedKwh: number;
  cashbackWon: number;
  billSavingWon: number;
  totalMonthlyBenefitWon: number;
}

export const AI_PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01',
    title: 'VOC·약관 비정형 지식화',
    sourceTag: 'Firecrawl 120건 + 한전 약관',
    detail:
      '관리비 합산 청구, 단일·종합계약 예외 조항 등 4대 이탈 약관을 3개의 생활 언어 조건으로 분해',
  },
  {
    step: '02',
    title: '3-Step 맥락 기반 자격 추론',
    sourceTag: 'AI 자가진단 에이전트',
    detail:
      '거주 형태·청구 방식·요금 구간만 선택하면 개별 세대 부과 여부 및 예외 해당 여부를 즉시 판별',
  },
  {
    step: '03',
    title: '고객번호·혜택 초개인화 매칭',
    sourceTag: 'Kaggle 동절기 프로파일 연동',
    detail:
      '오피스텔 자취생 전용 고객번호 10초 조회 경로와 동절기 예상 환급·요금 절감액을 원클릭 제시',
  },
];

export const AB_MISSION_SCENARIO = {
  badge: '공통 가상 시나리오 미션',
  missionText:
    "미션: 당신은 대학가 오피스텔 자취생입니다. 매달 관리비 고지서에 '세대별 전기요금'이 별도 항목으로 부과되지만, 본인의 한전 10자리 고객번호는 모르는 상태입니다. 아래 안내 화면을 보고 ① 본인이 신청 가능한 대상인지 판단한 뒤, ② 최종 행동 버튼을 눌러주세요.",
  correctJudgment: 'eligible' as const,
  correctReasonSummary:
    '오피스텔 관리비 고지서에 세대별 전기요금이 별도 항목으로 구분 부과되는 경우, 관리사무소·한전 계약 확인을 통해 개별 세대 에너지캐시백 신청 대상에 해당합니다.',
};

export const PLAN_A_POLICY_DATA = {
  portalHeader: '한전ON · 주택용 에너지캐시백 사업 안내 및 참여 신청',
  noticeTag: '공고 제2026-12호 · 표준 약관 전문',
  eligibilityParagraphs: [
    '1. 참여 대상: 주민등록표상 구성원이 있는 일반 가정용(주택용) 고객 중 한전과 직접 전기사용계약을 체결한 개별 세대, 또는 아파트·오피스텔·연립·다세대 등 집합건물(고압 아파트/오피스텔 포함) 내 개별 세대로서 세대별 전력량계가 설치되어 있고 관리주체가 세대별 사용량 정보를 제출하거나 한전과 종합계약/단일계약 정산 협약이 체결된 세대.',
    '2. 신청 주체 원칙: 신청 주소지에 주민등록이 되어 있는 세대주 또는 세대원이 본인 인증을 거쳐 신청하여야 하며, 관리비 고지서에 전기요금이 포함되는 집합건물 세대의 경우에도 단지 내 세대별 실사용량 검침 및 배분 부과가 이루어지는 경우에는 세대별 신청이 허용됨(단, 관리사무소 협조 및 단지 등록 여부에 따라 정산 시점이 상이할 수 있음).',
  ],
  exclusionTable: [
    {
      category: '신규 전기사용 개시 세대',
      criteria:
        '직전 2개년 동월분 사용전력량 이력이 존재하지 않거나 신축 건물 최초 입주 후 산정 기준월(최소 비교 기간) 미충족 세대 (단, 과거 거주자 이력 승계 또는 지역 평균 적용 예외 조항 별도 확인 필요)',
    },
    {
      category: '단일계약 · 관리비 정액 포함',
      criteria:
        '월세 또는 관리비에 전기요금이 정액으로 일괄 포함되어 세대별 사용량 분리 산정이 불가한 원룸·고시원·쉐어하우스, 또는 관리주체가 세대별 검침 데이터를 한전에 미제출하는 고압 단일계약 오피스텔',
    },
    {
      category: '비주거용(업무·일반용) 계약',
      criteria:
        '건축물대장 및 한전 계약종별이 주택용(저압/고압)이 아닌 일반용(갑/을)·업무용 오피스텔로 분류된 호실 (단, 실제 상시 주거 사실 입증 및 주택용 전환 특례 적용 시 예외적으로 검토 가능)',
    },
    {
      category: '고객번호 미확인 · 명의 불일치',
      criteria:
        '한전 10자리 고객번호가 입력되지 않거나, 전입신고 주소지와 한전 등록 지번/호수(동·호) 매칭이 불일치하여 자동 검증이 보류된 경우',
    },
  ],
  customerNumberGuide: [
    '① 한전 직접 계약 세대: 지로/모바일 전기요금 청구서 우측 상단에 표기된 10자리 숫자(예: 01-2345-6789) 확인.',
    '② 관리비 합산 고지 집합건물(아파트·오피스텔): 관리비 명세서 상 세대 전기요금 부과 내역 확인 후 단지 공용 고객번호와 구분하여 아파트아이 앱 또는 관할 관리사무소 문의를 통해 세대 검침 등록 여부 확인. 고객번호 미상 시 한전 고객센터(국번 없이 123) 또는 관할 지사 내방·전화 상담을 통해 계약종별 및 주소지 고객번호 조회 필요.',
    '③ 산정 기준 안내: 직전 2개년 동일 기간 평균 사용량 대비 절감률(%)을 기준으로 산정하며, 당해 연도 1% 이상 절감 시 구간별 차등 단가 적용(2026년 하반기 한시 확대 종료 이후 기본·차등 단가 기준 적용).',
  ],
};

export const PLAN_B_QUESTIONS: PlanBQuestion[] = [
  {
    id: 'housing',
    stepNumber: 1,
    question: 'Q1. 현재 거주 형태는 어디인가요?',
    helperText: '건물 형태에 따라 한전 계약 구조와 확인 절차가 달라집니다.',
    options: [
      {
        id: 'oneroom',
        label: '원룸 · 다가구',
        sublabel: '빌라, 다세대, 단독주택 자취방',
      },
      {
        id: 'officetel',
        label: '오피스텔',
        sublabel: '주거용·복합 오피스텔 세대',
        badge: '자취생 다수',
      },
      {
        id: 'apartment',
        label: '아파트',
        sublabel: '단지형 공동주택 세대',
      },
    ],
  },
  {
    id: 'billing',
    stepNumber: 2,
    question: 'Q2. 전기요금은 어떻게 내시나요?',
    helperText: '고지서 이름보다 “세대별 사용량 분리 부과 여부”가 핵심입니다.',
    options: [
      {
        id: 'individual',
        label: '한전 개별 고지서',
        sublabel: '한전 앱·카카오톡·종이 고지서로 직접 납부',
      },
      {
        id: 'separate_in_admin',
        label: '관리비 고지서에 세대 전기료 별도 표기',
        sublabel: '관리비 안에 ‘세대 전기요금’ 항목이 따로 찍혀 나옴',
        badge: '신청 가능',
      },
      {
        id: 'flat_included',
        label: '정액 관리비에 완전 포함',
        sublabel: '사용량과 무관하게 매달 고정 관리비만 납부',
      },
    ],
  },
  {
    id: 'usage',
    stepNumber: 3,
    question: 'Q3. 겨울철 월평균 전기요금은 어느 정도인가요?',
    helperText: 'Kaggle 1인 가구 동절기 전력 패턴과 연동해 예상 환급액을 계산합니다.',
    options: [
      {
        id: 'tier_10k',
        label: '1만 원대',
        sublabel: '월 130 kWh 내외 · 소형 절전형 가구',
      },
      {
        id: 'tier_20_30k',
        label: '2~3만 원대',
        sublabel: '월 180~240 kWh · Kaggle 1인 가구 표준 구간',
        badge: 'Kaggle 표준',
      },
      {
        id: 'tier_40k_plus',
        label: '4만 원 이상',
        sublabel: '월 260 kWh 이상 · 동절기 난방 집중형',
      },
    ],
  },
];

export const PLAN_B_USAGE_SIMULATIONS: Record<string, UsageSimulationSpec> = {
  tier_10k: {
    estimatedKwh: 130,
    kwhBandLabel: '120~140 kWh',
    savingPercent: 10,
    savedKwh: 13,
    cashbackWon: 1040,
    billSavingWon: 2780,
    totalMonthlyBenefitWon: 3820,
  },
  tier_20_30k: {
    estimatedKwh: 220,
    kwhBandLabel: '180~240 kWh (Kaggle 1인 가구 표준)',
    savingPercent: 10,
    savedKwh: 22,
    cashbackWon: 1760,
    billSavingWon: 4710,
    totalMonthlyBenefitWon: 6470,
  },
  tier_40k_plus: {
    estimatedKwh: 290,
    kwhBandLabel: '260~310 kWh (난방 집중 구간)',
    savingPercent: 10,
    savedKwh: 29,
    cashbackWon: 2320,
    billSavingWon: 6950,
    totalMonthlyBenefitWon: 9270,
  },
};

