import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LocalUserState {
  hobbies: string;
  goals: string;
  isMale: boolean;
  age: string;
  level: string;
  fullname: string;
  setHobbies: (hobbies: string) => void;
  setGoals: (goals: string) => void;
  setIsMale: (isMale: boolean) => void;
  setAge: (age: string) => void;
  setLevel: (level: string) => void;
  setFullname: (fullname: string) => void;
}

const useLocalUserStore = create<LocalUserState>((set) => ({
  hobbies: '',
  goals: '',
  isMale: false,
  age: '',
  level: '',
  fullname: '',
  setHobbies: (hobbies: string) => set({ hobbies }),
  setGoals: (goals: string) => set({ goals }),
  setIsMale: (isMale: boolean) => set({ isMale }),
  setAge: (age: string) => set({ age }),
  setLevel: (level: string) => set({ level }),
  setFullname: (fullname: string) => set({ fullname }),
  saveToStorage: async () => {
    try {
      const state = useLocalUserStore.getState();
      const userData = {
        hobbies: state.hobbies,
        goals: state.goals,
        isMale: state.isMale,
        age: state.age,
        level: state.level,
        fullname: state.fullname
      };
      await AsyncStorage.setItem('localUserData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  },
  loadFromStorage: async () => {
    try {
      const userData = await AsyncStorage.getItem('localUserData');
      if (userData) {
        const parsedData = JSON.parse(userData);    
        set(parsedData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }
}))

export default useLocalUserStore;   

