import { useColorScheme } from 'react-native';
import { useStore } from '../store/useStore';

export function useDarkMode() {
  const systemColorScheme = useColorScheme();
  const darkModePreference = useStore((state) => state.darkModePreference);

  const isDark =
    darkModePreference === 'dark' ||
    (darkModePreference === 'system' && systemColorScheme === 'dark');

  return isDark;
}
