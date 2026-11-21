import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action, Copy, LoadError, LoadingJournal, palette, Surface, ui } from '@/components/court-ui';
import DateField from '@/components/date-field';
import { confirmAction } from '@/lib/confirm';
import { FOCUSES, sessionDraft, validateDraft, type Draft, type FieldErrors, type Rating } from '@/lib/journal-model';
import { useJournal } from '@/state/journal';

export default function EditorRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const { status, store } = useJournal();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  return <SafeAreaView style={ui.screen}>
    {status === 'loading' ? <LoadingJournal /> : status === 'error' ? <LoadError retry={() => { void store.load(); }} />
      : <SessionEditor key={id ?? 'new'} id={id} />}
  </SafeAreaView>;
}

function SessionEditor({ id }: { id?: string }) {
  const { sessions, pending, store } = useJournal();
  // Capture the original only after hydration. Keep the mounted form stable through save/delete.
  const [original] = useState(() => id === undefined ? undefined : sessions.find((session) => session.id === id));
  const [initial] = useState(() => sessionDraft(original));
  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [operationError, setOperationError] = useState<string | null>(null);
  const [operation, setOperation] = useState<'saving' | 'deleting' | null>(null);
  const [allowLeave, setAllowLeave] = useState(false);
  const submitting = useRef(false);
  const confirming = useRef(false);
  const positions = useRef<Partial<Record<keyof Draft, number>>>({});
  const scroll = useRef<ScrollViewInstance>(null);
  const dirty = (Object.keys(initial) as (keyof Draft)[]).some((field) => draft[field] !== initial[field]);
  const busy = pending || operation !== null;

  const disablePrevention = usePreventRemove(!allowLeave && (dirty || busy), ({ repeat }) => {
    if (submitting.current || store.getSnapshot().pending || confirming.current) return;
    confirming.current = true;
    void confirmAction('Discard your changes?', '', 'Keep Editing', 'Discard', true).then((discard) => {
      confirming.current = false;
      if (discard) { setAllowLeave(true); repeat(); }
    });
  });

  function returnToHistory() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function finish() {
    Keyboard.dismiss();
    setAllowLeave(true);
    disablePrevention();
    returnToHistory();
  }

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    if (submitting.current || pending) return;
    setDraft((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  async function save() {
    if (submitting.current || store.getSnapshot().pending) return;
    Keyboard.dismiss();
    const result = validateDraft(draft);
    setErrors(result.errors);
    setOperationError(null);
    if (!result.valid) {
      const field = (['practiceDate', 'duration', 'focus', 'rating', 'notes'] as const).find((key) => result.errors[key]);
      if (field) {
        AccessibilityInfo.announceForAccessibility(result.errors[field]!);
        requestAnimationFrame(() => scroll.current?.scrollTo({ y: Math.max(0, (positions.current[field] ?? 0) - 16), animated: true }));
      }
      return;
    }
    submitting.current = true;
    setOperation('saving');
    try {
      await store.save(result.values, id);
      finish();
    } catch {
      setOperationError("Couldn't save your session. Please try again.");
      AccessibilityInfo.announceForAccessibility("Couldn't save your session. Please try again.");
      // Error and retry action are together at the bottom, next to the save button.
      requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    } finally {
      submitting.current = false;
      setOperation(null);
    }
  }

  async function deleteSession() {
    if (id === undefined || submitting.current || confirming.current || store.getSnapshot().pending) return;
    Keyboard.dismiss();
    confirming.current = true;
    const confirmed = await confirmAction('Delete this session? This cannot be undone.', '', 'Cancel', 'Delete', true);
    confirming.current = false;
    if (!confirmed || submitting.current || store.getSnapshot().pending) return;
    submitting.current = true;
    setOperation('deleting');
    setOperationError(null);
    try {
      await store.remove(id);
      finish();
    } catch {
      setOperationError("Couldn't delete your session. Please try again.");
      AccessibilityInfo.announceForAccessibility("Couldn't delete your session. Please try again.");
      requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    } finally {
      submitting.current = false;
      setOperation(null);
    }
  }

  if (id !== undefined && !original) return <View style={ui.center}>
    <Copy style={ui.heading}>Session not found</Copy><Copy>This entry is no longer available. Your journal has not been changed.</Copy>
    <Action onPress={returnToHistory}>Back to history</Action>
  </View>;

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <View style={[ui.content, styles.header]}>
      <Pressable onPress={() => { if (!submitting.current && !pending) returnToHistory(); }} disabled={busy}
        accessibilityRole="button" accessibilityLabel="Cancel and return to history" accessibilityState={{ disabled: busy }}
        style={({ pressed }) => [styles.cancel, pressed && ui.pressed, busy && ui.disabled]}>
        <Copy style={{ fontWeight: '600' }}>← Cancel</Copy>
      </Pressable>
      <Copy style={ui.title} accessibilityRole="header">{id === undefined ? 'Log Session' : 'Edit Session'}</Copy>
    </View>
    <ScrollView ref={scroll} contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets={false}>
      <View style={{ gap: 6 }}>
        <Copy style={ui.eyebrow}>A MOMENT TO REFLECT</Copy>
        <Copy style={{ color: palette.muted }}>Capture today&apos;s effort. Build on it next time.</Copy>
        <Copy style={ui.hint}>All fields required except notes.</Copy>
      </View>
      <Field title="Practice date" error={errors.practiceDate} onLayout={(y) => { positions.current.practiceDate = y; }}>
        <DateField value={draft.practiceDate} onChange={(value) => update('practiceDate', value)} disabled={busy} invalid={!!errors.practiceDate} />
      </Field>
      <Field title="Duration" error={errors.duration} onLayout={(y) => { positions.current.duration = y; }}>
        <Copy style={ui.hint}>Minutes · 1–1440</Copy>
        <TextInput value={draft.duration} onChangeText={(value) => update('duration', value)} editable={!busy}
          accessibilityLabel="Duration in minutes, required, 1 to 1440" keyboardType="number-pad" placeholder="e.g. 60"
          placeholderTextColor={palette.muted} style={[ui.input, !!errors.duration && ui.inputError]} />
      </Field>
      <Field title="Practice focus" error={errors.focus} onLayout={(y) => { positions.current.focus = y; }}>
        <Copy style={ui.hint}>What did you work on?</Copy>
        <View style={styles.choices}>
          {FOCUSES.map((focus) => <Pressable key={focus} onPress={() => update('focus', focus)} disabled={busy}
            accessibilityRole="radio" accessibilityLabel={focus} accessibilityState={{ checked: draft.focus === focus, disabled: busy }}
            style={({ pressed }) => [styles.choice, draft.focus === focus && styles.selected, pressed && ui.pressed]}>
            <Copy style={{ fontWeight: draft.focus === focus ? '700' : '400' }}>{draft.focus === focus ? '✓ ' : ''}{focus}</Copy>
          </Pressable>)}
        </View>
      </Field>
      <Field title="Performance rating" error={errors.rating} onLayout={(y) => { positions.current.rating = y; }}>
        <Copy>How did practice feel?</Copy>
        <View style={styles.ratings}>
          {([1, 2, 3, 4, 5] as Rating[]).map((rating) => <Pressable key={rating} disabled={busy} onPress={() => update('rating', rating)}
            accessibilityRole="radio" accessibilityLabel={`${rating} out of 5`} accessibilityState={{ checked: draft.rating === rating, disabled: busy }}
            style={({ pressed }) => [styles.rating, draft.rating === rating && styles.selected, pressed && ui.pressed]}>
            <Copy style={{ fontWeight: '700' }}>{rating}</Copy>
          </Pressable>)}
        </View>
        <Copy style={ui.hint}>{draft.rating ? `Selected: ${draft.rating} / 5` : '1 · Tough day   →   5 · Felt great'}</Copy>
      </Field>
      <Field title="Notes (optional)" error={errors.notes} onLayout={(y) => { positions.current.notes = y; }}>
        <Copy>What went well? What should I work on next?</Copy>
        <TextInput value={draft.notes} onChangeText={(value) => update('notes', value)} editable={!busy} multiline maxLength={1000}
          accessibilityLabel="Practice notes, optional, maximum 1000 characters" placeholder="A small win, a useful reminder…"
          placeholderTextColor={palette.muted} textAlignVertical="top" style={[ui.input, styles.notes, !!errors.notes && ui.inputError]} />
        <Copy style={[ui.hint, { textAlign: 'right' }]} accessibilityLabel={`${draft.notes.length} of 1000 characters`}>{draft.notes.length} / 1000</Copy>
      </Field>
      <View style={{ gap: 12 }}>
        {operationError && <View style={ui.errorBox} accessibilityRole="alert"><Copy style={{ color: palette.error }}>{operationError}</Copy></View>}
        <Action onPress={() => { void save(); }} disabled={busy} busy={operation === 'saving'}>
          {operation === 'saving' ? 'Saving…' : id === undefined ? 'Save Session' : 'Save Changes'}
        </Action>
        <Copy style={[ui.hint, ui.centerText]}>Saved on this device. Just for you.</Copy>
      </View>
      {id !== undefined && <View style={styles.deleteArea}>
        <Action kind="danger" onPress={() => { void deleteSession(); }} disabled={busy} busy={operation === 'deleting'}>
          {operation === 'deleting' ? 'Deleting…' : 'Delete Session'}
        </Action>
      </View>}
    </ScrollView>
  </KeyboardAvoidingView>;
}

function Field({ title, error, children, onLayout }: PropsWithChildren<{ title: string; error?: string; onLayout: (y: number) => void }>) {
  return <View onLayout={(event) => onLayout(event.nativeEvent.layout.y)}><Surface style={styles.field}>
    <Copy style={ui.label} accessibilityRole="header">{title}</Copy>
    {children}
    {!!error && <Copy style={ui.error} accessibilityRole="alert">{error}</Copy>}
  </Surface></View>;
}

const styles = StyleSheet.create({
  header: { gap: 2, paddingTop: 0, paddingBottom: 8 },
  cancel: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingRight: 16 },
  field: { gap: 10, padding: 16 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choice: { minHeight: 48, borderWidth: 1, borderColor: palette.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, justifyContent: 'center' },
  selected: { backgroundColor: palette.yellow, borderColor: palette.green, borderWidth: 2 },
  ratings: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rating: { minWidth: 44, minHeight: 48, flexGrow: 1, borderWidth: 1, borderColor: palette.border, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 10 },
  notes: { minHeight: 148 },
  deleteArea: { marginTop: 12, paddingTop: 24, borderTopWidth: 1, borderTopColor: palette.border, paddingBottom: 16 },
});
