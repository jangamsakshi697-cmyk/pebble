import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { api } from '../api';
import { useTheme } from '../theme';
import { Avatar, Btn, TopBar } from '../components';

export default function NewChatScreen({ navigation }) {
  const { c } = useTheme();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [group, setGroup] = useState(false);
  const [picked, setPicked] = useState([]);
  const [gname, setGname] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      try { setResults(q.trim() ? await api(`/users?q=${encodeURIComponent(q.trim())}`) : []); } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const isPicked = (u) => picked.some((p) => p._id === u._id);
  const toggle = (u) => setPicked((p) => (isPicked(u) ? p.filter((x) => x._id !== u._id) : [...p, u]));

  const open = async (u) => {
    if (group) return toggle(u);
    try {
      const conv = await api('/conversations/direct', { method: 'POST', body: { userId: u._id } });
      navigation.replace('Chat', { conversation: conv });
    } catch (e) { Alert.alert('Could not open chat', e.message); }
  };

  const createGroup = async () => {
    setBusy(true);
    try {
      const conv = await api('/conversations/group', { method: 'POST', body: { name: gname.trim(), memberIds: picked.map((p) => p._id) } });
      navigation.replace('Chat', { conversation: conv });
    } catch (e) { Alert.alert('Could not create group', e.message); setBusy(false); }
  };

  const Tab = ({ label, on }) => (
    <TouchableOpacity onPress={() => { setGroup(label === 'New group'); setPicked([]); }} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: on ? c.bg : 'transparent' }}>
      <Text style={{ fontWeight: '600', color: on ? c.text : c.sub }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <TopBar title="New chat" onBack={() => navigation.goBack()} />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: 14, padding: 4 }}>
          <Tab label="Message" on={!group} /><Tab label="New group" on={group} />
        </View>
        {group && (
          <TextInput value={gname} onChangeText={setGname} placeholder="Group name" placeholderTextColor={c.sub}
            style={{ backgroundColor: c.surface, borderRadius: 14, height: 48, paddingHorizontal: 16, marginTop: 12, fontSize: 16, color: c.text }} />
        )}
        <TextInput value={q} onChangeText={setQ} placeholder="Search by name or email" placeholderTextColor={c.sub} autoCapitalize="none" autoFocus
          style={{ backgroundColor: c.surface, borderRadius: 14, height: 48, paddingHorizontal: 16, marginTop: 12, fontSize: 16, color: c.text }} />
        {group && picked.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
            {picked.map((p) => (
              <TouchableOpacity key={p._id} onPress={() => toggle(p)} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: 20, paddingVertical: 6, paddingLeft: 6, paddingRight: 12, marginRight: 8 }}>
                <Avatar name={p.name} size={26} /><Text style={{ marginLeft: 8, color: c.text }}>{p.name}  {'\u00D7'}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
      <FlatList
        data={results}
        keyExtractor={(u) => u._id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: c.sub, marginTop: 40 }}>{q.trim() ? 'No users found' : 'Search for someone to start chatting'}</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => open(item)} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 }}>
            <Avatar name={item.name} size={46} online={item.isOnline} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{item.name}</Text>
              <Text style={{ fontSize: 13, color: c.sub, marginTop: 2 }}>{item.email}</Text>
            </View>
            {group && (
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: isPicked(item) ? c.accent : c.line, backgroundColor: isPicked(item) ? c.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {isPicked(item) && <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{'\u2713'}</Text>}
              </View>
            )}
          </TouchableOpacity>
        )}
      />
      {group && (
        <View style={{ padding: 16 }}>
          <Btn title={`Create group${picked.length ? ` (${picked.length})` : ''}`} onPress={createGroup} busy={busy} disabled={!gname.trim() || !picked.length} />
        </View>
      )}
    </View>
  );
}
