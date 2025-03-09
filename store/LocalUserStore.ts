import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserData, UserDataPersona } from '@/types/User.model';
import { Teacher } from '@/types/Teacher.model';

interface LocalUserState extends UserData {
  setUserData: (data: Partial<UserData>) => void;
  saveToStorage: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  logUserData: () => void;
  getUserPersona: () => UserDataPersona;
  getUserData: () => UserData;
  setTeacher: (teacher: Teacher | null) => void;
}

const useLocalUserStore = create<LocalUserState>((set, get) => ({
  hobbies: '',
  goals: '',
  isMale: false,
  age: '',
  level: '',
  fullname: '',
  teacher: null,
  setUserData: (data: Partial<UserData>) => set((state) => ({
    ...state,
    ...data
  })),
  setTeacher: (teacher: Teacher | null) => set({ teacher }),
  saveToStorage: async () => {
    try {
      const state = useLocalUserStore.getState();
      const userData: UserData = {
        hobbies: state.hobbies,
        goals: state.goals,
        isMale: state.isMale,
        age: state.age,
        level: state.level,
        fullname: state.fullname,
        teacher: state.teacher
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
  },

  getUserData: () => {
    const state = get();
    return {
      hobbies: state.hobbies,
      goals: state.goals,
      isMale: state.isMale,
      age: state.age,
      level: state.level,
      fullname: state.fullname,
      teacher: state.teacher
    };
  }
}))

export default useLocalUserStore;   

