import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { io } from 'socket.io-client';
import { API_URL } from '../config';
import { api, setToken } from '../api';
import { registerPush } from '../push';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [token, setTok] = useState(null);
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);

  // restore saved session
  useEffect(() => {
    (async () => {
      const t = await SecureStore.getItemAsync('token');
      const u = await SecureStore.getItemAsync('user');
      if (t && u) { setToken(t); setTok(t); setUser(JSON.parse(u)); }
      setLoading(false);
    })();
  }, []);

  // connect the socket with the JWT whenever we are logged in
  useEffect(() => {
    if (!token) return;
    registerPush();
    const s = io(API_URL, { auth: { token }, transports: ['websocket'] });
    setSocket(s);
    return () => { s.disconnect(); setSocket(null); };
  }, [token]);

  const save = async (data) => {
    await SecureStore.setItemAsync('token', data.token);
    await SecureStore.setItemAsync('user', JSON.stringify(data.user));
    setToken(data.token); setTok(data.token); setUser(data.user);
  };

  const login = async (email, password) =>
    save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (name, email, password) =>
    save(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
  const logout = async () => {
    await api('/users/push-token', { method: 'PUT', body: { token: null } }).catch(() => {});
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    setToken(null); setTok(null); setUser(null);
  };

  return <Ctx.Provider value={{ token, user, socket, loading, login, register, logout }}>{children}</Ctx.Provider>;
}
