import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, ExternalLink, Smartphone, RotateCcw } from 'lucide-react';
import { PRESENTATION_CONFIG } from '../data/analysisData';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function buildLiveExperimentQrUrl(): string {
  if (typeof window === 'undefined') {
    return `${PRESENTATION_CONFIG.defaultQrUrl}/?tab=tab2&mode=experiment#tab2`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('tab', 'tab2');
  url.searchParams.set('mode', 'experiment');
  url.hash = 'tab2';
  return url.toString();
}

export function QrModal({ isOpen, onClose }: QrModalProps) {
  const [qrUrl, setQrUrl] = useState<string>(() => buildLiveExperimentQrUrl());
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setQrUrl(buildLiveExperimentQrUrl());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0052A4]/10 text-[#0052A4]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="qr-modal-title"
                className="text-base font-bold text-[#0F172A]"
              >
                {PRESENTATION_CONFIG.qrTitle}
              </h2>
              <p className="text-xs text-slate-500">
                스캔 시 Tab 2 실제 실험 참여 모드로 바로 진입합니다
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
            aria-label="QR코드 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {PRESENTATION_CONFIG.qrDescription}
        </p>

        {/* 큼직한 QR 코드 영역 */}
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
            <QRCodeSVG
              value={qrUrl || buildLiveExperimentQrUrl()}
              size={220}
              bgColor="#FFFFFF"
              fgColor="#0F172A"
              level="M"
            />
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#047857]">
            LIVE · 스캔 즉시 Tab 2 A/B 교차 실험 시작
          </span>
        </div>

        {/* URL 확인 및 복사 */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="qr-target-url"
              className="block text-xs font-semibold text-slate-600"
            >
              연결 URL (현재 접속 주소 + Tab 2 직행 파라미터)
            </label>
            <button
              type="button"
              onClick={() => setQrUrl(buildLiveExperimentQrUrl())}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0052A4] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              현재 주소로 재설정
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="qr-target-url"
              type="url"
              value={qrUrl}
              onChange={(e) => setQrUrl(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#0052A4] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  <span className="text-[#10B981]">복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  <span>복사</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <a
            href={qrUrl || '#'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0052A4] hover:underline"
          >
            <span>새 탭에서 링크 열기</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            발표 화면으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
