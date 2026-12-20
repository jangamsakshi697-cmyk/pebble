import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';
import { Logo, Btn, Field } from '../components';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { c } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) return setError('Fill every field. Password needs 6 or more characters.');
    setBusy(true);
    try { await register(name.trim(), email.trim(), password); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior="padding">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 28 }} keyboardShouldPersistTaps="handled">
        <Logo />
        <Text style={{ fontSize: 30, fontWeight: '700', color: c.text, marginTop: 24 }}>Create your account</Text>
        <Text style={{ fontSize: 16, color: c.sub, marginTop: 6, marginBottom: 28 }}>It takes less than a minute.</Text>
        <Field placeholder="Your name" value={name} onChangeText={setName} />
        <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field placeholder="Password (6+ characters)" secure value={password} onChangeText={setPassword} />
        {!!error && <Text style={{ color: c.danger, marginBottom: 12 }}>{error}</Text>}
        <Btn title="Sign up" onPress={submit} busy={busy} />
        <Text style={{ color: c.sub, textAlign: 'center', marginTop: 22 }}>
          Already have an account? <Text style={{ color: c.accent, fontWeight: '600' }} onPress={() => navigation.goBack()}>Log in</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
