import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, TextInput, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';
import { Avatar } from '../components';
import { chatName, listTime } from '../utils';

export default function ChatListScreen({ navigation }) {
  const { user, socket } = useAuth();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    try { setChats(await api('/conversations')); } catch {}
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    if (!socket) return;
    const refresh = () => load();
    ['message:new', 'message:updated', 'conversation:new', 'presence'].forEach((e) => socket.on(e, refresh));
    return () => ['message:new', 'message:updated', 'conversation:new', 'presence'].forEach((e) => socket.off(e, refresh));
  }, [socket, load]);

  const shown = useMemo(
    () => chats.filter((x) => chatName(x, user.id).toLowerCase().includes(q.trim().toLowerCase())),
    [chats, q, user.id]
  );

  const renderItem = ({ item }) => {
    const other = item.members.find((m) => m._id !== user.id);
    const last = item.lastMessage;
    const name = chatName(item, user.id);
    const preview = last?.deleted ? 'Message deleted' : last ? (last.image && !last.text ? 'Photo' : last.text) : 'Say hello';
    const unread = item.unread > 0;
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('Chat', { conversation: item })}
        style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 }}>
        <Avatar name={name} size={52} online={!item.isGroup && other?.isOnline} />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{name}</Text>
            {!!last && <Text style={{ fontSize: 12, color: unread ? c.accent : c.sub, marginLeft: 8 }}>{listTime(last.createdAt)}</Text>}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 14, color: unread ? c.text : c.sub, fontWeight: unread ? '600' : '400' }}>
              {item.isGroup && last ? `${last.sender?.name?.split(' ')[0]}: ` : ''}{preview}
            </Text>
            {unread && (
              <View style={{ backgroundColor: c.accent, minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, marginLeft: 8 }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{item.unread}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: c.text }}>Chats</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} hitSlop={10}><Avatar name={user.name} size={38} /></TouchableOpacity>
        </View>
        <TextInput value={q} onChangeText={setQ} placeholder="Search chats" placeholderTextColor={c.sub}
          style={{ backgroundColor: c.surface, borderRadius: 14, height: 44, paddingHorizontal: 16, marginTop: 14, fontSize: 15, color: c.text }} />
      </View>
      {loading ? <ActivityIndicator style={{ marginTop: 60 }} color={c.accent} /> : (
        <FlatList
          data={shown}
          keyExtractor={(x) => x._id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={c.accent} />}
          contentContainerStyle={{ paddingBottom: 120, flexGrow: 1 }}
          ListEmptyComponent={
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 40 }}>
              <Text style={{ fontSize: 20, fontWeight: '700', color: c.text }}>{q ? 'No chats found' : 'No chats yet'}</Text>
              <Text style={{ fontSize: 15, color: c.sub, marginTop: 8, textAlign: 'center' }}>{q ? 'Try a different name.' : 'Tap + to say hello to someone.'}</Text>
            </View>
          }
        />
      )}
      <TouchableOpacity onPress={() => navigation.navigate('NewChat')} activeOpacity={0.85}
        style={{ position: 'absolute', right: 22, bottom: insets.bottom + 24, width: 60, height: 60, borderRadius: 30, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }}>
        <Text style={{ color: '#fff', fontSize: 32, marginTop: -3 }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}
