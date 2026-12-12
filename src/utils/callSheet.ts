import type { CallSheet, TimelineItem } from '../types';

const STORAGE_KEY = 'tiny-call-sheet:v1';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyCallSheet(): CallSheet {
  return {
    title: '',
    date: getTodayIso(),
    location: '',
    generalCallTime: '07:00',
    scenes: [],
    cast: [],
  };
}

export function createSampleCallSheet(): CallSheet {
  return {
    title: 'KOCHI EXPRESS - Day 4',
    date: getTodayIso(),
    location: 'Princess Street, Fort Kochi, Kerala 682001',
    generalCallTime: '06:30',
    scenes: [
      {
        id: 'sc-1',
        sceneNumber: '12A',
        description: 'INT. KASHI ART CAFE - Hari waits at the corner table, checks his phone',
        time: '08:00',
      },
      {
        id: 'sc-2',
        sceneNumber: '12B',
        description: 'INT. KASHI ART CAFE - Biju rushes in with the envelope and sits down',
        time: '09:30',
      },
      {
        id: 'sc-3',
        sceneNumber: '14',
        description: 'EXT. FORT KOCHI BEACH - Walk-and-talk along the Chinese fishing nets',
        time: '11:45',
      },
      {
        id: 'sc-4',
        sceneNumber: '15',
        description: 'EXT. RO-RO JETTY - Meera intercepts Hari before the ferry departs',
        time: '14:15',
      },
    ],
    cast: [
      {
        id: 'cast-1',
        name: 'Nivin Pauly',
        character: 'Hari',
        callTime: '07:00',
      },
      {
        id: 'cast-2',
        name: 'Aju Varghese',
        character: 'Biju',
        callTime: '07:30',
      },
      {
        id: 'cast-3',
        name: 'Grace Antony',
        character: 'Meera',
        callTime: '12:30',
      },
    ],
  };
}

export function parseTimeToMinutes(hhmm: string): number {
  if (!hhmm || !hhmm.includes(':')) return Number.MAX_SAFE_INTEGER;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return Number.MAX_SAFE_INTEGER;
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  if (!hhmm || !hhmm.includes(':')) return 'TBD';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDateLong(isoDate: string): string {
  if (!isoDate) return 'Date TBD';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

const KIND_PRIORITY: Record<TimelineItem['kind'], number> = {
  general: 0,
  cast: 1,
  scene: 2,
};

export function buildTimeline(sheet: CallSheet): TimelineItem[] {
  const items: TimelineItem[] = [];

  if (sheet.generalCallTime) {
    items.push({
      id: 'general-call',
      kind: 'general',
      time: sheet.generalCallTime,
      label: 'CREW CALL',
      title: 'General Crew Call',
      subtitle: sheet.location ? sheet.location : 'All crew report to set',
    });
  }

  for (const member of sheet.cast) {
    items.push({
      id: `cast-${member.id}`,
      kind: 'cast',
      time: member.callTime,
      label: 'CAST CALL',
      title: member.name || 'Unnamed Actor',
      subtitle: member.character ? `as ${member.character}` : undefined,
    });
  }

  for (const scene of sheet.scenes) {
    items.push({
      id: `scene-${scene.id}`,
      kind: 'scene',
      time: scene.time,
      label: scene.sceneNumber ? `SC ${scene.sceneNumber}` : 'SCENE',
      title: scene.description || 'Untitled scene',
    });
  }

  return items.sort((a, b) => {
    const timeDiff = parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
    if (timeDiff !== 0) return timeDiff;
    const kindDiff = KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];
    if (kindDiff !== 0) return kindDiff;
    return a.label.localeCompare(b.label, undefined, { numeric: true });
  });
}

export function loadFromStorage(): CallSheet | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CallSheet>;
    return normalizeCallSheet(parsed);
  } catch {
    return null;
  }
}

export function saveToStorage(sheet: CallSheet): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function normalizeCallSheet(data: Partial<CallSheet>): CallSheet {
  return {
    title: typeof data.title === 'string' ? data.title : '',
    date: typeof data.date === 'string' ? data.date : getTodayIso(),
    location: typeof data.location === 'string' ? data.location : '',
    generalCallTime: typeof data.generalCallTime === 'string' ? data.generalCallTime : '07:00',
    scenes: Array.isArray(data.scenes)
      ? data.scenes.map((s) => ({
          id: typeof s.id === 'string' ? s.id : generateId(),
          sceneNumber: typeof s.sceneNumber === 'string' ? s.sceneNumber : '',
          description: typeof s.description === 'string' ? s.description : '',
          time: typeof s.time === 'string' ? s.time : '',
        }))
      : [],
    cast: Array.isArray(data.cast)
      ? data.cast.map((c) => ({
          id: typeof c.id === 'string' ? c.id : generateId(),
          name: typeof c.name === 'string' ? c.name : '',
          character: typeof c.character === 'string' ? c.character : '',
          callTime: typeof c.callTime === 'string' ? c.callTime : '',
        }))
      : [],
  };
}

// Compact URL hash encoding so anyone can open a shared call sheet on their phone without a backend
interface CompactPayload {
  t?: string;
  d: string;
  l: string;
  g: string;
  s: Array<[string, string, string]>; // [sceneNumber, description, time]
  c: Array<[string, string, string]>; // [name, character, callTime]
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSheetToShareUrl(sheet: CallSheet): string {
  const payload: CompactPayload = {
    t: sheet.title || undefined,
    d: sheet.date,
    l: sheet.location,
    g: sheet.generalCallTime,
    s: sheet.scenes.map((sc) => [sc.sceneNumber, sc.description, sc.time]),
    c: sheet.cast.map((m) => [m.name, m.character, m.callTime]),
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#s=${encoded}`;
}

export function decodeSheetFromHash(hash: string): CallSheet | null {
  if (!hash || !hash.startsWith('#s=')) return null;
  try {
    const encoded = hash.slice(3);
    if (!encoded) return null;
    const json = fromBase64Url(encoded);
    const payload = JSON.parse(json) as Partial<CompactPayload>;
    return {
      title: typeof payload.t === 'string' ? payload.t : '',
      date: typeof payload.d === 'string' ? payload.d : '',
      location: typeof payload.l === 'string' ? payload.l : '',
      generalCallTime: typeof payload.g === 'string' ? payload.g : '',
      scenes: Array.isArray(payload.s)
        ? payload.s.map((entry) => ({
            id: generateId(),
            sceneNumber: String(entry[0] ?? ''),
            description: String(entry[1] ?? ''),
            time: String(entry[2] ?? ''),
          }))
        : [],
      cast: Array.isArray(payload.c)
        ? payload.c.map((entry) => ({
            id: generateId(),
            name: String(entry[0] ?? ''),
            character: String(entry[1] ?? ''),
            callTime: String(entry[2] ?? ''),
          }))
        : [],
    };
  } catch {
    return null;
  }
}
