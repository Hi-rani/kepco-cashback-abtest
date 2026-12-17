import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { SlideTopBar } from './components/SlideTopBar';
import { Slide1Cover } from './components/slides/Slide1Cover';
import { Slide2ProblemVoc } from './components/slides/Slide2ProblemVoc';
import { Slide3DataAnalysis } from './components/slides/Slide3DataAnalysis';
import { Slide4AbCompare } from './components/slides/Slide4AbCompare';
import { Slide5EmpiricalReport } from './components/slides/Slide5EmpiricalReport';
import { Slide6RoiSimulator } from './components/slides/Slide6RoiSimulator';
import { Slide7Vision } from './components/slides/Slide7Vision';
import { Tab2AiAbTest } from './components/Tab2AiAbTest';
import { QrModal } from './components/QrModal';

const TOTAL_SLIDES = 7;

function detectTestQueryParam(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('mode')?.toLowerCase() === 'test';
}

function detectMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

export function App() {
  const [isTestQuery, setIsTestQuery] = useState<boolean>(() =>
    detectTestQueryParam()
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    detectMobileViewport()
  );
  const [allowMobileDeckExit, setAllowMobileDeckExit] =
    useState<boolean>(false);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);

  // 모바일 뷰포트 감지
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const showCleanParticipantView =
    isTestQuery || (isMobile && !allowMobileDeckExit);

  // 데스크톱 PPT 슬라이드 키보드 단축키 (←, →, Space, 1~7)
  useEffect(() => {
    if (showCleanParticipantView) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isQrOpen) {
        if (e.key === 'Escape') setIsQrOpen(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
        return;
      }

      if (e.key === ' ') {
        // 버튼에 포커스가 있지 않을 때만 Space로 다음 슬라이드 이동
        if (tag !== 'BUTTON') {
          e.preventDefault();
          setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentSlide((prev) => Math.max(0, prev - 1));
        return;
      }

      if (/^[1-7]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        setCurrentSlide(idx);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCleanParticipantView, isQrOpen]);

  const handleExitTestMode = () => {
    if (typeof window !== 'undefined') {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('mode');
      cleanUrl.searchParams.delete('tab');
      cleanUrl.hash = '';
      window.history.replaceState({}, '', cleanUrl.toString());
    }
    setIsTestQuery(false);
    setAllowMobileDeckExit(true);
    setCurrentSlide(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 피험자 전용 클린 모드 (?mode=test 또는 모바일 접속 시)
  if (showCleanParticipantView) {
    return (
      <div className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#0F172A]">
        <div className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0052A4] text-white">
                <Zap className="h-4 w-4" />
              </div>
              <span className="text-xs font-extrabold text-[#0F172A] sm:text-sm">
                KEPCO 에너지캐시백 사용성 평가
              </span>
            </div>
            <span className="rounded-full bg-[#0052A4]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0052A4]">
              참여자 전용
            </span>
          </div>
        </div>

        <main className="mx-auto max-w-3xl px-3.5 py-5 sm:px-6">
          <Tab2AiAbTest
            isCleanTestMode={true}
            onExitTestMode={handleExitTestMode}
          />
        </main>
      </div>
    );
  }

  // 데스크톱 16:9 무스크롤 풀스크린 PPT 슬라이드덱
  const renderSlide = () => {
    switch (currentSlide) {
      case 0:
        return (
          <Slide1Cover
            onNextSlide={() => setCurrentSlide(1)}
            onJumpToSlide={(idx) => setCurrentSlide(idx)}
          />
        );
      case 1:
        return <Slide2ProblemVoc />;
      case 2:
        return <Slide3DataAnalysis />;
      case 3:
        return <Slide4AbCompare />;
      case 4:
        return <Slide5EmpiricalReport />;
      case 5:
        return <Slide6RoiSimulator />;
      case 6:
        return <Slide7Vision />;
      default:
        return (
          <Slide1Cover
            onNextSlide={() => setCurrentSlide(1)}
            onJumpToSlide={(idx) => setCurrentSlide(idx)}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
      <SlideTopBar
        currentSlide={currentSlide}
        totalSlides={TOTAL_SLIDES}
        onSelectSlide={(idx) => setCurrentSlide(idx)}
        onPrev={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
        onNext={() =>
          setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
        }
        onOpenQr={() => setIsQrOpen(true)}
      />

      <main className="min-h-0 flex-1 overflow-hidden p-4 lg:p-5">
        <div
          key={currentSlide}
          className="mx-auto h-full w-full max-w-[1440px] animate-slideFade"
        >
          {renderSlide()}
        </div>
      </main>

      <QrModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} />
    </div>
  );
}

export default App;
