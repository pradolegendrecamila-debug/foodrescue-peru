import { create } from 'zustand';
import { db, User, Business, Pack, initializeDB } from './db';
import { track } from './analytics';

interface SearchFilters {
  query: string;
  categoria: string;
  distancia: number;
  precioMax: number;
  soloStock: boolean;
  horaRecojo: string; // "Mañana", "Tarde", "Noche", "Todos"
}

interface AppState {
  currentUser: User | null;
  currentBusiness: Business | null;
  activeRole: 'consumidor' | 'negocio' | 'admin' | null;
  district: string;
  userLocation: { lat: number; lng: number } | null;
  searchFilters: SearchFilters;
  cart: { pack: Pack | null; cantidad: number } | null;
  online: boolean;
  
  // Actions
  init: () => void;
  setCurrentUser: (user: User | null) => void;
  setCurrentBusiness: (biz: Business | null) => void;
  setActiveRole: (role: 'consumidor' | 'negocio' | 'admin' | null) => void;
  setDistrict: (dist: string) => void;
  setUserLocation: (loc: { lat: number; lng: number } | null) => void;
  updateFilters: (updates: Partial<SearchFilters>) => void;
  resetFilters: () => void;
  addToCart: (pack: Pack, qty: number) => void;
  clearCart: () => void;
  setOnline: (status: boolean) => void;
  logout: () => void;
}

const defaultFilters: SearchFilters = {
  query: '',
  categoria: 'Todos',
  distancia: 5, // DEFAULT 5 km (RN-12)
  precioMax: 40,
  soloStock: false,
  horaRecojo: 'Todos',
};

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  currentBusiness: null,
  activeRole: null,
  district: 'Trujillo Centro',
  userLocation: { lat: -8.1116, lng: -79.0288 }, // TRUJILLO CENTER (RN-12)
  searchFilters: defaultFilters,
  cart: null,
  online: true,

  init: () => {
    if (typeof window === 'undefined') return;
    
    // Seed DB if not done already
    initializeDB();

    // Check for active session in localStorage
    const savedUserId = localStorage.getItem('fr_session_user_id');
    const savedRole = localStorage.getItem('fr_session_role') as any;

    if (savedUserId) {
      const user = db.users.get(savedUserId);
      if (user) {
        let biz: Business | null = null;
        if (user.rol === 'negocio') {
          biz = db.businesses.getByUserId(user.id) || null;
        }
        set({
          currentUser: user,
          currentBusiness: biz,
          activeRole: savedRole || user.rol,
          district: user.distrito,
          userLocation: { lat: user.lat, lng: user.lng }
        });
      }
    }

    // Set online status listener
    set({ online: navigator.onLine });
    window.addEventListener('online', () => set({ online: true }));
    window.addEventListener('offline', () => set({ online: false }));
  },

  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem('fr_session_user_id', user.id);
      localStorage.setItem('fr_session_role', user.rol);
      set({ currentUser: user, activeRole: user.rol, district: user.distrito, userLocation: { lat: user.lat, lng: user.lng } });
    } else {
      localStorage.removeItem('fr_session_user_id');
      localStorage.removeItem('fr_session_role');
      set({ currentUser: null, activeRole: null, currentBusiness: null });
    }
  },

  setCurrentBusiness: (biz) => set({ currentBusiness: biz }),
  
  setActiveRole: (role) => {
    if (role) {
      localStorage.setItem('fr_session_role', role);
    } else {
      localStorage.removeItem('fr_session_role');
    }
    set({ activeRole: role });
  },

  setDistrict: (dist) => set({ district: dist }),
  
  setUserLocation: (loc) => set({ userLocation: loc }),

  updateFilters: (updates) => set((state) => ({
    searchFilters: { ...state.searchFilters, ...updates }
  })),

  resetFilters: () => set({ searchFilters: defaultFilters }),

  addToCart: (pack, qty) => set({ cart: { pack, cantidad: qty } }),
  
  clearCart: () => set({ cart: null }),

  setOnline: (status) => set({ online: status }),

  logout: () => {
    const user = get().currentUser;
    if (user) {
      track('logout_complete', { email: user.email, rol: user.rol });
    }
    localStorage.removeItem('fr_session_user_id');
    localStorage.removeItem('fr_session_role');
    set({
      currentUser: null,
      currentBusiness: null,
      activeRole: null,
      cart: null,
      searchFilters: defaultFilters
    });
  }
}));
