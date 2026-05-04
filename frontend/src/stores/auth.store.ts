import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  token: string;
}

interface AuthStore {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: (() => {
  try {
    const saved = localStorage.getItem('crash-user');
    console.log('RE-INICIALIZANDO store:', saved ? 'HAY USUARIO' : 'NO HAY USUARIO');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
})(),
  setUser: (user) => {
    localStorage.setItem('crash-user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    console.log('Ejecutando logout');
    localStorage.removeItem('crash-user');
    localStorage.removeItem('auth-storage');
    set({ user: null });
    console.log('Logout completo');
  },
}));