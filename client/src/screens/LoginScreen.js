import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';
import { Logo, Btn, Field } from '../components';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { c } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(''); setBusy(true);
    try { await login(email.trim(), password); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior="padding">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 28 }} keyboardShouldPersistTaps="handled">
        <Logo />
        <Text style={{ fontSize: 30, fontWeight: '700', color: c.text, marginTop: 24 }}>Welcome back</Text>
        <Text style={{ fontSize: 16, color: c.sub, marginTop: 6, marginBottom: 28 }}>Log in to continue chatting.</Text>
        <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field placeholder="Password" secure value={password} onChangeText={setPassword} />
        {!!error && <Text style={{ color: c.danger, marginBottom: 12 }}>{error}</Text>}
        <Btn title="Log in" onPress={submit} busy={busy} disabled={!email || !password} />
        <Text style={{ color: c.sub, textAlign: 'center', marginTop: 22 }}>
          New here? <Text style={{ color: c.accent, fontWeight: '600' }} onPress={() => navigation.navigate('Register')}>Create an account</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
