import {
  FileSearch,
  Workflow,
  BarChart3,
  Calculator,
} from 'lucide-react';
import { NAVIGATION_TABS, type TabId } from '../data/analysisData';

interface TabNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TAB_ICONS: Record<TabId, typeof FileSearch> = {
  tab1: FileSearch,
  tab2: Workflow,
  tab3: BarChart3,
  tab4: Calculator,
};

export function TabNav({ activeTab, onSelectTab }: TabNavProps) {
  return (
    <nav
      aria-label="발표 섹션 네비게이션"
      className="border-b border-slate-200/80 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-2 lg:grid-cols-4">
          {NAVIGATION_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`group flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#0052A4] bg-[#0052A4]/[0.04] shadow-xs'
                    : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-[#F8FAFC]'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#0052A4] text-white'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/70 group-hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`tabular-nums text-[11px] font-bold tracking-tight ${
                        isActive ? 'text-[#0052A4]' : 'text-slate-400'
                      }`}
                    >
                      STEP {tab.shortNumber} · {tab.targetDuration}
                    </span>
                    <kbd
                      className={`hidden rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold lg:inline-flex ${
                        isActive
                          ? 'border-[#0052A4]/30 bg-[#0052A4]/10 text-[#0052A4]'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                      title={`키보드 숫자키 ${Number(tab.shortNumber)}번 단축키`}
                    >
                      {Number(tab.shortNumber)}
                    </kbd>
                  </div>
                  <div
                    className={`mt-0.5 truncate text-sm font-bold ${
                      isActive ? 'text-[#0F172A]' : 'text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-500">
                    {tab.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
