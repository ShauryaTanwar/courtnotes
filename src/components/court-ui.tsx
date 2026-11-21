import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type TextProps, type ViewStyle, type StyleProp } from 'react-native';

export const palette = {
  cream: '#F7F5ED', green: '#173E2D', yellow: '#D5E85A', white: '#FFFFFF',
  muted: '#57665C', border: '#D9DFD4', paleGreen: '#EAF0E5', error: '#A82F2D', paleError: '#FFF0EA',
};

export function Copy({ style, ...props }: TextProps) {
  return <Text {...props} style={[ui.body, style]} />;
}

export function Action({ children, onPress, disabled = false, kind = 'primary', busy = false, label }: PropsWithChildren<{
  onPress: () => void; disabled?: boolean; kind?: 'primary' | 'accent' | 'outline' | 'danger'; busy?: boolean; label?: string;
}>) {
  const foreground = kind === 'primary' ? palette.white : kind === 'danger' ? palette.error : palette.green;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [ui.button, kind === 'primary' ? ui.primary : kind === 'accent' ? ui.accent : ui.outline,
        kind === 'danger' && { borderColor: palette.error }, (disabled || busy) && ui.disabled, pressed && ui.pressed]}>
      {busy && <ActivityIndicator color={foreground} />}
      <Copy style={[ui.buttonText, { color: foreground }]}>{children}</Copy>
    </Pressable>
  );
}

export function Surface({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[ui.surface, style]}>{children}</View>;
}

export function LoadingJournal() {
  return <View style={ui.center}><ActivityIndicator size="large" color={palette.green} /><Copy accessibilityLiveRegion="polite">Loading sessions…</Copy></View>;
}

export function LoadError({ retry }: { retry: () => void }) {
  return <View style={ui.center}><Copy style={ui.heading}>Let&apos;s try loading again</Copy>
    <Copy style={ui.centerText} accessibilityRole="alert">Couldn&apos;t load your sessions. Please try again.</Copy>
    <Copy style={[ui.hint, ui.centerText]}>Existing data has been kept. Try loading it again to continue.</Copy>
    <Action onPress={retry}>Retry</Action></View>;
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.cream },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 700, alignSelf: 'center' },
  body: { fontSize: 16, lineHeight: 24, color: palette.green },
  title: { fontSize: 28, lineHeight: 35, fontWeight: '700', color: palette.green },
  heading: { fontSize: 21, lineHeight: 29, fontWeight: '600', color: palette.green },
  eyebrow: { fontSize: 12, lineHeight: 18, fontWeight: '700', letterSpacing: 2, color: palette.muted },
  hint: { fontSize: 14, lineHeight: 21, color: palette.muted },
  surface: { backgroundColor: palette.white, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: palette.border, gap: 16 },
  button: { minHeight: 52, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  primary: { backgroundColor: palette.green, borderWidth: 1, borderColor: palette.green },
  accent: { backgroundColor: palette.yellow, borderWidth: 1, borderColor: palette.yellow },
  outline: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border },
  disabled: { opacity: 0.5 }, pressed: { opacity: 0.75 },
  center: { flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center', gap: 18 },
  centerText: { textAlign: 'center' },
  error: { color: palette.error, fontSize: 14, lineHeight: 21 },
  errorBox: { backgroundColor: palette.paleError, borderWidth: 1, borderColor: palette.error, padding: 16, borderRadius: 14, gap: 8 },
  input: { minHeight: 52, backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: palette.green, fontSize: 16, lineHeight: 24 },
  inputError: { borderColor: palette.error },
  label: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: palette.green },
});
