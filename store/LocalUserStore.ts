import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account } from '@/types';
import { Profile } from '@/types/DB/Profile.model';
import { VirtualTeacher } from '@/types/DB/VirtualTeacher.model';

interface LocalUserState {
  account: Account;
  setAccountData: (data: Partial<Account>) => void;
  setProfileData: (data: Partial<Profile>) => void;
  saveToStorage: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  logAccountData: () => void;
  getAccount: () => Account;
  setVirtualTeacher: (teacher: VirtualTeacher | null) => void;
}

const defaultAccount: Account = {
  username: '',
  email: '',
  role: '',
  profile: {
    hobbies: '',
    goals: '',
    isMale: false,
    age: '',
    level: '',
    fullName: '',
    virtualTeacherId: undefined,
    virtualTeacher: undefined
  }
};

const useLocalUserStore = create<LocalUserState>((set, get) => ({
  account: {...defaultAccount},
  
  setAccountData: (data: Partial<Account>) => set((state) => ({
    account: {
      ...state.account,
      ...data
    }
  })),
  
  setProfileData: (data: Partial<Profile>) => set((state) => ({
    account: {
      ...state.account,
      profile: {
        ...state.account.profile,
        ...data
      }
    }
  })),
  
  setVirtualTeacher: (teacher: VirtualTeacher | null) => set((state) => {
    // Handle teacher properly with optional/undefined fields
    const updatedProfile: Partial<Profile> = {
      ...state.account.profile,
      virtualTeacher: teacher || undefined,
      virtualTeacherId: teacher?.id || undefined
    };
    
    return {
      account: {
        ...state.account,
        profile: updatedProfile as Profile
      }
    };
  }),
  
  saveToStorage: async () => {
    try {
      const state = useLocalUserStore.getState();
      await AsyncStorage.setItem('localUserData', JSON.stringify(state.account));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  },
  
  loadFromStorage: async () => {
    try {
      const userData = await AsyncStorage.getItem('localUserData');
      if (userData) {
        const parsedData = JSON.parse(userData);
        set({ account: parsedData });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  },
  
  logAccountData: () => {
    const state = useLocalUserStore.getState();
    console.log('Account Data:', state.account);
  },
  
  getAccount: () => {
    return get().account;
  }
}));

export default useLocalUserStore;   

