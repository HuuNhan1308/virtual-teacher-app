import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  hobbies: string;
  goals: string;
  isMale: boolean;
  age: string;
  level: string;
  fullname: string;
}

interface LocalUserState extends UserData {
  setUserData: (data: Partial<UserData>) => void;
  saveToStorage: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
}

const useLocalUserStore = create<LocalUserState>((set) => ({
  hobbies: '',
  goals: '',
  isMale: false,
  age: '',
  level: '',
  fullname: '',
  setUserData: (data: Partial<UserData>) => set((state) => ({
    ...state,
    ...data
  })),
  saveToStorage: async () => {
    try {
      const state = useLocalUserStore.getState();
      const userData: UserData = {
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
  },
  
  logUserData: () => {
    const state = useLocalUserStore.getState();
    console.log('User Data:', {
      fullname: state.fullname,
      age: state.age,
      isMale: state.isMale,
      level: state.level,
      hobbies: state.hobbies,
      goals: state.goals,
      teacher: state.teacher
    });
  },
  
  getUserPersona: () => {
    const state = get();
    return {
      hobbies: state.hobbies,
      goals: state.goals,
      isMale: state.isMale,
      age: state.age,
      fullName: state.fullname,
      virtualTeacherId: state.teacher?.id || null
    };
  }
}))

export default useLocalUserStore;   

