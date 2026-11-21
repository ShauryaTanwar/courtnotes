import { Alert, Platform } from 'react-native';

export function confirmAction(title: string, message: string, cancel: string, confirm: string, destructive = false): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}${message ? `\n\n${message}` : ''}`));
  return new Promise((resolve) => {
    Alert.alert(title, message || undefined, [
      { text: cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirm, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}
