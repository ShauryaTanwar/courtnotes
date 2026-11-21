import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type PropsWithChildren } from 'react';

import { JournalStore } from '@/lib/journal-store';

const JournalContext = createContext<JournalStore | null>(null);

export function JournalProvider({ children }: PropsWithChildren) {
  const [store] = useState(() => new JournalStore(AsyncStorage, randomUUID));
  useEffect(() => { void store.load(); }, [store]);
  return <JournalContext.Provider value={store}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const store = useContext(JournalContext);
  if (!store) throw new Error('JournalProvider is missing');
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { ...state, store };
}
