import { TextInput, View } from 'react-native';

import { formatPracticeDate, isCalendarDate } from '@/lib/journal-model';

import { Copy, palette, ui } from './court-ui';
import type { DateFieldProps } from './date-field.types';

export default function DateField({ value, onChange, disabled, invalid }: DateFieldProps) {
  return <View style={{ gap: 8 }}>
    <TextInput accessibilityLabel="Practice date, YYYY-MM-DD" value={value} onChangeText={onChange}
      editable={!disabled} placeholder="YYYY-MM-DD" placeholderTextColor={palette.muted}
      style={[ui.input, invalid && ui.inputError]} />
    <Copy style={ui.hint}>{isCalendarDate(value) ? formatPracticeDate(value) : 'Enter a date as YYYY-MM-DD.'}</Copy>
  </View>;
}
