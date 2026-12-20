import { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const light = {
  bg: '#FFFFFF', surface: '#F4F5F7', text: '#14161A', sub: '#6B7280', line: '#ECEEF2',
  accent: '#4F46E5', onAccent: '#FFFFFF', chatBg: '#FAFAFC',
  mine: '#4F46E5', mineText: '#FFFFFF', other: '#F0F1F5', otherText: '#14161A',
  tick: 'rgba(255,255,255,0.65)', tickSeen: '#86EFAC', danger: '#DC2626', online: '#22C55E',
};
export const dark = {
  bg: '#0F1115', surface: '#1A1D24', text: '#F3F4F6', sub: '#9CA3AF', line: '#242831',
  accent: '#6366F1', onAccent: '#FFFFFF', chatBg: '#0B0D10',
  mine: '#4F46E5', mineText: '#FFFFFF', other: '#1F232B', otherText: '#F3F4F6',
  tick: 'rgba(255,255,255,0.6)', tickSeen: '#86EFAC', danger: '#F87171', online: '#22C55E',
};

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setMode] = useState('system'); // 'system' | 'light' | 'dark'
  useEffect(() => {
    SecureStore.getItemAsync('themeMode').then((m) => m && setMode(m)).catch(() => {});
  }, []);
  const change = (m) => { setMode(m); SecureStore.setItemAsync('themeMode', m).catch(() => {}); };
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  return <Ctx.Provider value={{ c: isDark ? dark : light, isDark, mode, setMode: change }}>{children}</Ctx.Provider>;
}
