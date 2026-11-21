import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { calendarDateToLocal, formatPracticeDate, localCalendarDate } from '@/lib/journal-model';

import { Action, Copy, palette, ui } from './court-ui';
import type { DateFieldProps } from './date-field.types';

export default function DateField({ value, onChange, disabled, invalid }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  return <View style={{ gap: 8 }}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Practice date: ${formatPracticeDate(value)}. Change date.`}
      accessibilityState={{ disabled, expanded: open }} disabled={disabled}
      onPress={() => setOpen((previous) => !previous)} style={[ui.input, invalid && ui.inputError]}>
      <Copy>{formatPracticeDate(value)}</Copy>
      <Copy style={ui.hint}>Tap to choose a date</Copy>
    </Pressable>
    {open && !disabled && <>
      <DateTimePicker value={calendarDateToLocal(value)} mode="date" maximumDate={new Date()}
        display={Platform.OS === 'ios' ? 'spinner' : 'default'} themeVariant="light" textColor={palette.green}
        style={{ width: '100%' }} accessibilityLabel="Practice date picker"
        onChange={(event, date) => {
          if (Platform.OS !== 'ios') setOpen(false);
          if (event.type === 'set' && date) onChange(localCalendarDate(date));
        }} />
      {Platform.OS === 'ios' && <Action kind="outline" onPress={() => setOpen(false)}>Done choosing date</Action>}
    </>}
  </View>;
}
