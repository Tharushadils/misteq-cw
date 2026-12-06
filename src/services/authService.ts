import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/models';

const USERS_KEY = '@misteq_users';
const SESSION_KEY = '@misteq_current_user';

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  },

  async updateProfile(uid: string, newName: string): Promise<User> {
    const trimmed = newName.trim();
    if (!trimmed) throw new Error('Name cannot be empty.');

    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];

    const idx = users.findIndex((u) => u.uid === uid);
    if (idx === -1) throw new Error('User not found.');

    users[idx] = { ...users[idx], name: trimmed };
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

    const { password: _, ...safeUser } = users[idx];
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  async register(name: string, email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    const rawUsers = await AsyncStorage.getItem(USERS_KEY);
    const users: User[] = rawUsers ? JSON.parse(rawUsers) : [];

    const exists = users.some((u) => u.email === normalizedEmail);
    if (exists) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User = {
      uid: `user_${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    users.push(newUser);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

    const { password: _, ...safeUser } = newUser;
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  async login(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    const rawUsers = await AsyncStorage.getItem(USERS_KEY);
    const users: User[] = rawUsers ? JSON.parse(rawUsers) : [];

    const matched = users.find(
      (u) => u.email === normalizedEmail && u.password === password
    );

    if (!matched) {
      throw new Error('Invalid email or password.');
    }

    const { password: _, ...safeUser } = matched;
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(SESSION_KEY);
  },
};