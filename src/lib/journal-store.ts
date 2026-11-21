import { localCalendarDate, parseJournal, sortSessions, validateDraft, type Session, type SessionValues } from './journal-model';

export const STORAGE_KEY = 'courtnotes.sessions.v1';
export type JournalStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
};
export type JournalSnapshot = {
  status: 'loading' | 'ready' | 'error';
  sessions: readonly Session[];
  pending: boolean;
  notice: string | null;
};

// The synchronous lock closes the gap before React can re-render disabled controls.
// Failed loads never reset storage; failed mutations never publish candidate data.
export class JournalStore {
  private snapshot: JournalSnapshot = { status: 'loading', sessions: [], pending: false, notice: null };
  private listeners = new Set<() => void>();
  private loading: Promise<void> | null = null;
  private locked = false;

  constructor(private storage: JournalStorage, private makeId: () => string, private now = () => new Date()) {}

  getSnapshot = (): JournalSnapshot => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private publish(update: Partial<JournalSnapshot>) {
    this.snapshot = { ...this.snapshot, ...update };
    this.listeners.forEach((listener) => listener());
  }

  load = (): Promise<void> => {
    if (this.loading) return this.loading;
    if (this.snapshot.status === 'ready') return Promise.resolve();
    this.publish({ status: 'loading' });
    this.loading = (async () => {
      try {
        const journal = parseJournal(await this.storage.getItem(STORAGE_KEY));
        this.publish({ status: 'ready', sessions: sortSessions(journal.sessions) });
      } catch {
        this.publish({ status: 'error' });
      } finally {
        this.loading = null;
      }
    })();
    return this.loading;
  };

  clearNotice = () => { this.publish({ notice: null }); };

  private async mutate(transform: (sessions: readonly Session[]) => Session[], notice: string): Promise<void> {
    if (this.snapshot.status !== 'ready') throw new Error('Wait for your sessions to load.');
    if (this.locked) throw new Error('A storage operation is already in progress.');
    this.locked = true;
    this.publish({ pending: true, notice: null });
    try {
      const next = sortSessions(transform(this.snapshot.sessions));
      await this.storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, sessions: next }));
      this.publish({ sessions: next, notice });
    } finally {
      this.locked = false;
      this.publish({ pending: false });
    }
  }

  save = (values: SessionValues, id?: string): Promise<void> => this.mutate((sessions) => {
    const validation = validateDraft({
      practiceDate: values.practiceDate, duration: String(values.durationMinutes),
      focus: values.focus, rating: values.rating, notes: values.notes,
    }, localCalendarDate(this.now()));
    if (!validation.valid) throw new Error('Invalid session');
    const timestamp = this.now().toISOString();
    if (id !== undefined) {
      const previous = sessions.find((session) => session.id === id);
      if (!previous) throw new Error('This session no longer exists.');
      return sessions.map((session) => session.id === id
        ? { ...validation.values, id, createdAt: previous.createdAt, updatedAt: timestamp } : session);
    }
    const newId = this.makeId();
    if (!newId.trim() || sessions.some((session) => session.id === newId)) throw new Error('Could not create a unique ID.');
    return [...sessions, { ...validation.values, id: newId, createdAt: timestamp, updatedAt: timestamp }];
  }, 'Session saved');

  remove = (id: string): Promise<void> => this.mutate((sessions) => {
    if (!sessions.some((session) => session.id === id)) throw new Error('This session no longer exists.');
    return sessions.filter((session) => session.id !== id);
  }, 'Session deleted');
}
