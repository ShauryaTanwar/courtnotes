import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action, Copy, LoadError, LoadingJournal, palette, Surface, ui } from '@/components/court-ui';
import { formatPracticeDate, type Session } from '@/lib/journal-model';
import { useJournal } from '@/state/journal';

export default function SessionHistory() {
  const { status, sessions, pending, notice, store } = useJournal();
  const openNew = () => {
    if (status !== 'ready' || pending) return;
    store.clearNotice();
    router.navigate('/editor');
  };
  return (
    <SafeAreaView style={ui.screen}>
      <View style={[ui.content, styles.header]}>
        <View style={styles.brandRow}>
          <View style={styles.mark} accessible={false}><View style={styles.markLine} /></View>
          <Copy style={ui.eyebrow}>YOUR PRACTICE JOURNAL</Copy>
        </View>
        <Copy style={ui.title} accessibilityRole="header">CourtNotes</Copy>
        <Copy style={{ color: palette.muted }}>Practice. Reflect. Improve.</Copy>
      </View>
      {status === 'loading' ? <LoadingJournal /> : status === 'error' ? <LoadError retry={() => { void store.load(); }} /> : (
        <>
          <FlatList data={sessions} keyExtractor={(item) => item.id}
            contentContainerStyle={[ui.content, styles.list, !sessions.length && styles.emptyList]}
            ListHeaderComponent={<View style={styles.listHeading}>
              <Copy style={ui.eyebrow}>SESSION HISTORY</Copy>
              <Copy style={ui.hint}>{sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</Copy>
            </View>}
            ListEmptyComponent={<View style={styles.empty}>
              <Surface style={styles.emptyCard}>
                <Copy style={styles.emptySymbol} accessible={false}>↗</Copy>
                <Copy style={[ui.heading, ui.centerText]}>Make time on court count.</Copy>
                <Copy style={[ui.centerText, { color: palette.muted }]}>Your next improvement starts with your first session.</Copy>
                <Action onPress={openNew} kind="accent">Log Session</Action>
              </Surface>
            </View>}
            renderItem={({ item }) => <SessionCard session={item} disabled={pending} onPress={() => {
              store.clearNotice();
              router.navigate({ pathname: '/editor', params: { id: item.id } });
            }} />}
          />
          <View style={[ui.content, styles.footer]}>
            {notice && <View accessibilityLiveRegion="polite" style={styles.notice}><Copy style={{ fontWeight: '600' }}>✓ {notice}</Copy></View>}
            <Action onPress={openNew} disabled={pending}>Log Session</Action>
            <Copy style={[ui.hint, ui.centerText]}>A little reflection. A better next session.</Copy>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function SessionCard({ session, disabled, onPress }: { session: Session; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      accessibilityLabel={`Edit ${session.focus} session, ${formatPracticeDate(session.practiceDate)}, ${session.durationMinutes} minutes, rated ${session.rating} out of 5${session.notes ? `, ${session.notes.slice(0, 80)}` : ''}`}
      style={({ pressed }) => pressed && ui.pressed}>
      <Surface style={styles.card}>
        <View style={styles.cardTop}>
          <Copy style={[ui.heading, { flex: 1 }]}>{session.focus}</Copy>
          <Copy style={styles.rating}>{session.rating} / 5</Copy>
        </View>
        <Copy style={{ color: palette.muted }}>{formatPracticeDate(session.practiceDate)}</Copy>
        <View style={styles.cardBottom}>
          <Copy style={styles.minutes}>{session.durationMinutes} min</Copy>
          <Copy style={ui.hint} accessible={false}>View session →</Copy>
        </View>
        {!!session.notes && <Copy numberOfLines={2} style={styles.preview}>{session.notes}</Copy>}
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: 7, paddingTop: 20, paddingBottom: 18 },
  brandRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 10 },
  mark: { width: 26, height: 26, borderRadius: 13, backgroundColor: palette.yellow, overflow: 'hidden', borderWidth: 1, borderColor: palette.green },
  markLine: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: palette.green, position: 'absolute', left: -17, top: -7 },
  list: { paddingTop: 12, paddingBottom: 12, gap: 14 },
  listHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 },
  emptyList: { flexGrow: 1 }, empty: { flex: 1, justifyContent: 'center' },
  emptyCard: { alignItems: 'stretch', paddingVertical: 26, gap: 18 },
  emptySymbol: { alignSelf: 'center', backgroundColor: palette.paleGreen, borderRadius: 30, width: 56, height: 56, textAlign: 'center', fontSize: 32, lineHeight: 52 },
  footer: { paddingTop: 12, paddingBottom: 12, gap: 8 },
  card: { gap: 10 }, cardTop: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 },
  rating: { backgroundColor: palette.yellow, color: palette.green, fontWeight: '700', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  cardBottom: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' },
  minutes: { fontWeight: '600' }, preview: { borderTopWidth: 1, borderColor: palette.border, paddingTop: 10, color: palette.muted },
  notice: { padding: 12, backgroundColor: palette.paleGreen, borderRadius: 12 },
});
