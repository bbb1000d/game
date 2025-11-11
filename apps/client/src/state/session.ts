import { create } from 'zustand';
import { api } from '../lib/api';

interface SessionState {
  isBootstrapping: boolean;
  user: { id: string; email: string } | null;
  bootstrap: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  isBootstrapping: false,
  user: null,
  bootstrap: async () => {
    set({ isBootstrapping: true });
    try {
      const response = await api.get('/me');
      set({ user: { id: response.data.id, email: response.data.email }, isBootstrapping: false });
    } catch (err) {
      set({ user: null, isBootstrapping: false });
    }
  },
}));
