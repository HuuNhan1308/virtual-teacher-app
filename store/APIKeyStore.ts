import { create } from 'zustand';

interface APIKeyState {
  apiKey: string;
  setAPIKey: (key: string) => void;
}

const useAPIKeyStore = create<APIKeyState>((set) => ({
  apiKey: '',
  setAPIKey: (key: string) => set({ apiKey: key }),
}));

export default useAPIKeyStore; 