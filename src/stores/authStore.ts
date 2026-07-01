/**
 * AGS Thangamaligai — Store: Auth State (Zustand)
 *
 * Manages user authentication state, tokens, and active user profile info.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandSecureStorage } from '../utils/storage';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  city?: string;
  address?: string;
  state?: string;
  pincode?: string;
  dob?: string;
  anniversaryDate?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  nomineeName?: string;
  nomineeRelationship?: string;
  nomineePhone?: string;
  bankHolderName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankName?: string;
  bankBranch?: string;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  updateUser: (profile: Partial<UserProfile>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Default to null to show splash and login screens on startup
      token: null,
      user: null,
      login: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      updateUser: (profile) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...profile } : null,
        })),
    }),
    {
      name: 'ags-auth-storage',
      storage: createJSONStorage(() => zustandSecureStorage),
    }
  )
);
