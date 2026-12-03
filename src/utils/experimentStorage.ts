import type {
  ExperimentGroup,
  ExperimentSessionRecord,
} from '../data/analysisData';
import type { VariantRatedResult } from '../components/tab2/types';

export const LIVE_STORAGE_KEY = 'kepco_ab_live_results';
export const LIVE_UPDATE_EVENT = 'kepco-live-sessions-updated';

interface LegacyStoredEntry {
  id?: string;
  group?: ExperimentGroup;
  resultA?: VariantRatedResult;
  resultB?: VariantRatedResult;
  createdAt?: string;
}

export function createSessionRecordFromPair(
  group: ExperimentGroup,
  resultA: VariantRatedResult,
  resultB: VariantRatedResult,
  indexHint = 1
): ExperimentSessionRecord {
  return {
    id: `live-${Date.now()}`,
    participantLabel: `LIVE-${indexHint}`,
    group,
    aDurationSec: resultA.durationSec,
    bDurationSec: resultB.durationSec,
    aCorrect: resultA.isCorrect,
    bCorrect: resultB.isCorrect,
    aRating: resultA.rating,
    bRating: resultB.rating,
    aClicks: resultA.clickCount,
    aScrolls: resultA.scrollCount,
    bClicks: resultB.clickCount,
    createdAt: new Date().toISOString(),
  };
}

function normalizeStoredEntry(
  rawItem: unknown,
  idx: number
): ExperimentSessionRecord | null {
  if (!rawItem || typeof rawItem !== 'object') return null;

  const obj = rawItem as Partial<ExperimentSessionRecord> & LegacyStoredEntry;

  if (
    typeof obj.aDurationSec === 'number' &&
    typeof obj.bDurationSec === 'number'
  ) {
    return {
      id: obj.id ?? `live-${idx + 1}`,
      participantLabel: obj.participantLabel ?? `LIVE-${idx + 1}`,
      group: obj.group === 'group2' ? 'group2' : 'group1',
      aDurationSec: obj.aDurationSec,
      bDurationSec: obj.bDurationSec,
      aCorrect: Boolean(obj.aCorrect),
      bCorrect: Boolean(obj.bCorrect),
      aRating: typeof obj.aRating === 'number' ? obj.aRating : 3,
      bRating: typeof obj.bRating === 'number' ? obj.bRating : 5,
      aClicks: obj.aClicks,
      aScrolls: obj.aScrolls,
      bClicks: obj.bClicks,
      createdAt: obj.createdAt ?? new Date().toISOString(),
    };
  }

  // 기존 { resultA, resultB } 형태 호환
  if (obj.resultA && obj.resultB) {
    return {
      id: obj.id ?? `live-${idx + 1}`,
      participantLabel: `LIVE-${idx + 1}`,
      group: obj.group === 'group2' ? 'group2' : 'group1',
      aDurationSec: obj.resultA.durationSec,
      bDurationSec: obj.resultB.durationSec,
      aCorrect: obj.resultA.isCorrect,
      bCorrect: obj.resultB.isCorrect,
      aRating: obj.resultA.rating,
      bRating: obj.resultB.rating,
      aClicks: obj.resultA.clickCount,
      aScrolls: obj.resultA.scrollCount,
      bClicks: obj.resultB.clickCount,
      createdAt: obj.createdAt ?? new Date().toISOString(),
    };
  }

  return null;
}

export function loadLiveExperimentSessions(): ExperimentSessionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item, idx) => normalizeStoredEntry(item, idx))
      .filter((item): item is ExperimentSessionRecord => item !== null);
  } catch {
    return [];
  }
}

export function saveLiveExperimentSession(
  group: ExperimentGroup,
  resultA: VariantRatedResult,
  resultB: VariantRatedResult
): ExperimentSessionRecord {
  const existing = loadLiveExperimentSessions();
  const newRecord = createSessionRecordFromPair(
    group,
    resultA,
    resultB,
    existing.length + 1
  );

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        LIVE_STORAGE_KEY,
        JSON.stringify([...existing, newRecord])
      );
      window.dispatchEvent(new CustomEvent(LIVE_UPDATE_EVENT));
    } catch {
      // localStorage 제한 환경 무시
    }
  }

  return newRecord;
}

export function clearLiveExperimentSessions(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LIVE_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(LIVE_UPDATE_EVENT));
  } catch {
    // 무시
  }
}

/**
 * 카톡 회수 -> analysisData.ts의 preTestSessions 배열에 바로 붙여넣을 수 있는 1줄 JSON 코드 생성
 */
export function formatSessionJsonSnippet(
  record: ExperimentSessionRecord
): string {
  return JSON.stringify(record);
}

export interface WebhookPostResult {
  configured: boolean;
  sent: boolean;
}

/**
 * (선택 연동) VITE_WEBHOOK_URL 환경변수가 설정되어 있으면 Google Apps Script / Supabase 웹훅으로 POST 전송
 */
export async function postToWebhookIfConfigured(
  record: ExperimentSessionRecord
): Promise<WebhookPostResult> {
  const webhookUrl = import.meta.env.VITE_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return { configured: false, sent: false };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(record),
    });
    return { configured: true, sent: response.ok };
  } catch {
    return { configured: true, sent: false };
  }
}
