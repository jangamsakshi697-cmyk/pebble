import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './theme';

const EMOJIS = '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤪 🤗 🤔 🤨 😐 😏 🙄 😬 😌 😴 😷 🤒 🥳 😎 🤓 😕 😮 😲 🥺 😢 😭 😱 😓 😡 🤯 👍 👎 👌 ✌️ 🤞 🙏 👏 🙌 💪 👋 🤝 ❤️ 💛 💚 💙 💜 💔 💯 🔥 ✨ 🎉 🎂 🎁 🌹 ☕ 🍕 🏏 ⚽ 📚 💻 ✅ ❌'.split(' ');

export default function EmojiPicker({ onPick }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 240, backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: insets.bottom }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {EMOJIS.map((e) => (
          <TouchableOpacity key={e} onPress={() => onPick(e)} style={{ width: '12.5%', alignItems: 'center', paddingVertical: 8 }}>
            <Text style={{ fontSize: 26 }}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
