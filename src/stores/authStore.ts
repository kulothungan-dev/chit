/**
 * AGS Thangamaligai — Store: Auth State (Zustand)
 *
 * Manages user authentication state, tokens, and active user profile info.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandSecureStorage } from '../utils/storage';
import { useUIStore } from './uiStore';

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
  kycStatus?: 'pending' | 'verified' | 'rejected' | 'incomplete';
  preferredLanguage?: string;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isOnboardingCompleted: boolean;
  isBiometricEnabled: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  updateUser: (profile: Partial<UserProfile>) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setBiometricEnabled: (enabled: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isOnboardingCompleted: false,
      isBiometricEnabled: false,
      login: (token, user) => {
        set({ token, user });
        if (user.preferredLanguage) {
          useUIStore.getState().setLanguage(user.preferredLanguage);
        }
      },
      logout: () => set({ token: null, user: null }),
      updateUser: (profile) =>
        set((state) => {
          const updatedUser = state.user ? { ...state.user, ...profile } : (profile as UserProfile);
          if (profile.preferredLanguage) {
            useUIStore.getState().setLanguage(profile.preferredLanguage);
          }
          return { user: updatedUser };
        }),
      completeOnboarding: () => set({ isOnboardingCompleted: true }),
      resetOnboarding: () => set({ isOnboardingCompleted: false }),
      setBiometricEnabled: (enabled) => set({ isBiometricEnabled: enabled }),
    }),
    {
      name: 'ags-auth-storage',
      storage: createJSONStorage(() => zustandSecureStorage),
    }
  )
);

