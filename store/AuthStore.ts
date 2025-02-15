import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  authenticate: (token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
  token: null,
  isAuthenticated: false,
  authenticate: async (token: string) => {
    set({ token, isAuthenticated: true });
    try {
        await AsyncStorage.setItem('token', token)
    } catch (error) {
        console.error('Error saving token:', error)
    }
  },
  logout: async () => {
    set({ token: null, isAuthenticated: false });
    try {
        await AsyncStorage.removeItem('token')
        set({ token: null, isAuthenticated: false })
    } catch (error) {
        console.error('Error removing token:', error)
    }
  },
}));

export default useAuthStore;
