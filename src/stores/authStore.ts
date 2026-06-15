/**
 * AGS Thangamaligai — Store: Auth State (Zustand)
 *
 * Manages user authentication state, tokens, and active user profile info.
 */

import { create } from 'zustand';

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

export const useAuthStore = create<AuthState>((set) => ({
  // Default mock authenticated state for presentation/testing
  token: 'mock-jwt-token-xyz',
  user: {
    id: 'user-1',
    name: 'Venkatesh Prasad',
    phone: '+91 98765 43210',
    email: 'venkatesh.prasad@example.com',
    avatarUrl: undefined, // Will fallback to initials "VP"
    city: 'Chennai',
  },
  login: (token, user) => set({ token, user }),
  logout: () => set({ token: null, user: null }),
  updateUser: (profile) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...profile } : null,
    })),
}));
