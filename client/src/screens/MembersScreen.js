import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert } from 'react-native';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';
import { Avatar, TopBar } from '../components';

export default function MembersScreen({ route, navigation }) {
  const { user } = useAuth();
  const { c } = useTheme();
  const [conv, setConv] = useState(route.params.conversation);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const isAdmin = (conv.admins || []).includes(user.id);
  const isMember = (u) => conv.members.some((m) => m._id === u._id);

  useEffect(() => {
    let stale = false;
    const t = setTimeout(async () => {
      try {
        const r = q.trim() ? await api(`/users?q=${encodeURIComponent(q.trim())}`) : [];
        if (!stale) setResults(r);
      } catch {}
    }, 300);
    return () => { stale = true; clearTimeout(t); };
  }, [q]);

  const add = async (u) => {
    try {
      setConv(await api(`/conversations/${conv._id}/members`, { method: 'POST', body: { userIds: [u._id] } }));
      setQ('');
    } catch (e) { Alert.alert('Could not add', e.message); }
  };

  const searching = isAdmin && q.trim().length > 0;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <TopBar title={`${conv.name} (${conv.members.length})`} onBack={() => navigation.goBack()} />
      {isAdmin && (
        <TextInput value={q} onChangeText={setQ} placeholder="Add member: search name or email" placeholderTextColor={c.sub} autoCapitalize="none"
          style={{ margin: 16, height: 48, borderRadius: 14, paddingHorizontal: 16, backgroundColor: c.surface, color: c.text }} />
      )}
      <FlatList
        data={searching ? results : conv.members}
        keyExtractor={(u) => u._id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: c.sub }}>No users found</Text>}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 }}>
            <Avatar name={item.name} size={44} />
            <Text style={{ flex: 1, marginLeft: 14, fontSize: 16, color: c.text }}>{item.name}{item._id === user.id ? ' (You)' : ''}</Text>
            {searching ? (
              isMember(item) ? <Text style={{ color: c.sub }}>Added</Text> :
              <TouchableOpacity onPress={() => add(item)}><Text style={{ color: c.accent, fontWeight: '700' }}>Add</Text></TouchableOpacity>
            ) : (conv.admins || []).includes(item._id) && <Text style={{ color: c.accent, fontSize: 12 }}>Admin</Text>}
          </View>
        )}
      />
    </View>
  );
}
