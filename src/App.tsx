import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { TabNav } from './components/TabNav';
import { Tab1ProblemVoc } from './components/Tab1ProblemVoc';
import { Tab2AiAbTest } from './components/Tab2AiAbTest';
import { Tab3ExperimentReport } from './components/Tab3ExperimentReport';
import { Tab4RoiSimulator } from './components/Tab4RoiSimulator';
import { QrModal } from './components/QrModal';
import type { TabId } from './data/analysisData';

function getInitialTabFromUrl(): TabId {
  if (typeof window === 'undefined') return 'tab1';

  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab')?.toLowerCase();
  const hash = window.location.hash.replace('#', '').toLowerCase();
  const target = tabParam || hash;

  if (target === 'tab2' || target === '2') return 'tab2';
  if (target === 'tab3' || target === '3') return 'tab3';
  if (target === 'tab4' || target === '4') return 'tab4';
  return 'tab1';
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    getInitialTabFromUrl()
  );
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);

  // 키보드 숫자키 1~4 단축키로 탭 즉시 전환 (입력 폼 포커스 시 제외)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      const keyMap: Record<string, TabId> = {
        '1': 'tab1',
        '2': 'tab2',
        '3': 'tab3',
        '4': 'tab4',
      };

      const nextTab = keyMap[e.key];
      if (nextTab) {
        setActiveTab(nextTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#0F172A]">
      <Header onOpenQr={() => setIsQrOpen(true)} />
      <TabNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
        {activeTab === 'tab1' ? (
          <Tab1ProblemVoc />
        ) : activeTab === 'tab2' ? (
          <Tab2AiAbTest onGoToTab3={() => handleSelectTab('tab3')} />
        ) : activeTab === 'tab3' ? (
          <Tab3ExperimentReport />
        ) : (
          <Tab4RoiSimulator />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            KEPCO 미래 고객서비스 · AI 에너지캐시백 자가진단 UX 최적화 &amp; 행정
            자원 효율화
          </span>
          <span>
            단축키 <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">1</kbd>–<kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]">4</kbd> 탭 전환 · 데이터:{' '}
            <code className="font-mono text-[#0052A4]">
              src/data/analysisData.ts
            </code>
          </span>
        </div>
      </footer>

      <QrModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} />
    </div>
  );
}

export default App;
