import { View, Text, Switch } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';
import { Avatar, Btn, TopBar } from '../components';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { c, isDark, setMode } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <TopBar title="Profile" onBack={() => navigation.goBack()} />
      <View style={{ alignItems: 'center', paddingTop: 40, paddingHorizontal: 24 }}>
        <Avatar name={user?.name} size={104} />
        <Text style={{ fontSize: 24, fontWeight: '700', color: c.text, marginTop: 18 }}>{user?.name}</Text>
        <Text style={{ fontSize: 15, color: c.sub, marginTop: 4 }}>{user?.email}</Text>
        <View style={{ alignSelf: 'stretch', backgroundColor: c.surface, borderRadius: 16, padding: 16, marginTop: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 16, color: c.text }}>Dark mode</Text>
          <Switch value={isDark} onValueChange={(v) => setMode(v ? 'dark' : 'light')} trackColor={{ true: c.accent }} />
        </View>
        <View style={{ alignSelf: 'stretch', marginTop: 20 }}>
          <Btn title="Log out" kind="danger" onPress={logout} />
        </View>
      </View>
    </View>
  );
}
