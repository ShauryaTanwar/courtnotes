export const FOCUSES = ['Serving', 'Groundstrokes', 'Volleys', 'Footwork', 'Match Play'] as const;
export type PracticeFocus = (typeof FOCUSES)[number];
export type Rating = 1 | 2 | 3 | 4 | 5;
export type SessionValues = {
  practiceDate: string;
  durationMinutes: number;
  focus: PracticeFocus;
  rating: Rating;
  notes: string;
};
export type Session = SessionValues & { id: string; createdAt: string; updatedAt: string };
export type StoredJournal = { version: 1; sessions: Session[] };
export type Draft = {
  practiceDate: string;
  duration: string;
  focus: PracticeFocus | null;
  rating: Rating | null;
  notes: string;
};
export type FieldErrors = Partial<Record<keyof Draft, string>>;

export function localCalendarDate(date = new Date()): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}

// Construct calendar dates in local time, never as UTC midnight.
export function calendarDateToLocal(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function formatPracticeDate(value: string): string {
  return calendarDateToLocal(value).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
}

export function sessionDraft(session?: Session): Draft {
  return session
    ? { practiceDate: session.practiceDate, duration: String(session.durationMinutes), focus: session.focus, rating: session.rating, notes: session.notes }
    : { practiceDate: localCalendarDate(), duration: '', focus: null, rating: null, notes: '' };
}

export function validateDraft(draft: Draft, today = localCalendarDate()):
  { valid: true; values: SessionValues; errors: FieldErrors } | { valid: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  if (!isCalendarDate(draft.practiceDate)) errors.practiceDate = 'Choose a valid practice date.';
  else if (draft.practiceDate > today) errors.practiceDate = 'Practice date cannot be in the future.';
  const duration = draft.duration.trim();
  if (!/^\d+$/.test(duration) || !Number.isSafeInteger(Number(duration)) || Number(duration) < 1 || Number(duration) > 1440) {
    errors.duration = 'Enter a whole number of minutes from 1 to 1440.';
  }
  if (!FOCUSES.includes(draft.focus as PracticeFocus)) errors.focus = 'Choose a practice focus.';
  if (!Number.isInteger(draft.rating) || Number(draft.rating) < 1 || Number(draft.rating) > 5) errors.rating = 'Choose a rating from 1 to 5.';
  if (draft.notes.length > 1000) errors.notes = 'Keep notes to 1000 characters or fewer.';
  if (Object.keys(errors).length) return { valid: false, errors };
  return { valid: true, errors, values: {
    practiceDate: draft.practiceDate, durationMinutes: Number(duration),
    focus: draft.focus as PracticeFocus, rating: draft.rating as Rating, notes: draft.notes.trim(),
  } };
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match || !isCalendarDate(match[1]) || Number(match[2]) > 23 || Number(match[3]) > 59 || Number(match[4]) > 59) return false;
  if (match[5] !== 'Z' && (Number(match[5].slice(1, 3)) > 23 || Number(match[5].slice(4, 6)) > 59)) return false;
  return Number.isFinite(Date.parse(value));
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && item.id.trim().length > 0 && isCalendarDate(item.practiceDate)
    && typeof item.durationMinutes === 'number' && Number.isInteger(item.durationMinutes) && item.durationMinutes >= 1 && item.durationMinutes <= 1440
    && FOCUSES.includes(item.focus as PracticeFocus)
    && typeof item.rating === 'number' && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5
    && typeof item.notes === 'string' && item.notes.length <= 1000
    && isTimestamp(item.createdAt) && isTimestamp(item.updatedAt);
}

export function parseJournal(raw: string | null): StoredJournal {
  if (raw === null) return { version: 1, sessions: [] };
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object') throw new Error('Invalid journal');
  const data = value as Record<string, unknown>;
  if (data.version !== 1 || !Array.isArray(data.sessions) || !data.sessions.every(isSession)) throw new Error('Unsupported or invalid journal');
  const sessions = data.sessions as Session[];
  if (new Set(sessions.map((item) => item.id)).size !== sessions.length) throw new Error('Duplicate session IDs');
  return { version: 1, sessions };
}

export function sortSessions(sessions: readonly Session[]): Session[] {
  return [...sessions].sort((a, b) => b.practiceDate.localeCompare(a.practiceDate)
    || Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id));
}
