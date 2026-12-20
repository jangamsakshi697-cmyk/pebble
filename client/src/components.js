import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './theme';

const PALETTE = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
const colorFor = (name = '?') => PALETTE[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % PALETTE.length];

export function Avatar({ name = '?', size = 44, online }) {
  const { c } = useTheme();
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colorFor(name), alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: size * 0.42, fontWeight: '600' }}>{name[0]?.toUpperCase()}</Text>
      </View>
      {online && (
        <View style={{ position: 'absolute', right: -1, bottom: -1, width: size * 0.3, height: size * 0.3, borderRadius: size * 0.15, backgroundColor: c.online, borderWidth: 2, borderColor: c.bg }} />
      )}
    </View>
  );
}

export function Logo({ size = 60 }) {
  const { c } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.46, height: size * 0.36, borderRadius: size * 0.18, backgroundColor: '#fff' }} />
      <View style={{ position: 'absolute', left: size * 0.3, bottom: size * 0.2, width: size * 0.14, height: size * 0.14, backgroundColor: '#fff', transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

export function Btn({ title, onPress, busy, kind = 'solid', disabled }) {
  const { c } = useTheme();
  const solid = kind === 'solid';
  return (
    <TouchableOpacity onPress={onPress} disabled={busy || disabled} activeOpacity={0.85}
      style={{ height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: solid ? c.accent : 'transparent', borderWidth: solid ? 0 : 1, borderColor: kind === 'danger' ? c.danger : c.line, opacity: disabled ? 0.45 : 1 }}>
      {busy ? <ActivityIndicator color={solid ? '#fff' : c.accent} /> : (
        <Text style={{ fontSize: 16, fontWeight: '600', color: solid ? c.onAccent : kind === 'danger' ? c.danger : c.text }}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function Field({ secure, style, ...props }) {
  const { c } = useTheme();
  const [hide, setHide] = useState(!!secure);
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: 14, paddingHorizontal: 16, height: 52, marginBottom: 12 }, style]}>
      <TextInput {...props} secureTextEntry={hide} placeholderTextColor={c.sub} style={{ flex: 1, fontSize: 16, color: c.text }} />
      {secure && <Text onPress={() => setHide(!hide)} style={{ color: c.accent, fontWeight: '600', fontSize: 13 }}>{hide ? 'Show' : 'Hide'}</Text>}
    </View>
  );
}

export function TopBar({ title, onBack, right, children }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 6, paddingBottom: 10, paddingHorizontal: 12, backgroundColor: c.bg, borderBottomWidth: 1, borderBottomColor: c.line, flexDirection: 'row', alignItems: 'center' }}>
      {onBack && (
        <TouchableOpacity onPress={onBack} hitSlop={12} style={{ width: 36, height: 40, justifyContent: 'center' }}>
          <Text style={{ fontSize: 34, color: c.text, marginTop: -4 }}>{'\u2039'}</Text>
        </TouchableOpacity>
      )}
      {children || <Text style={{ flex: 1, fontSize: 18, fontWeight: '600', color: c.text, marginLeft: onBack ? 0 : 8 }}>{title}</Text>}
      {right}
    </View>
  );
}
