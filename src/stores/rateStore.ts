/**
 * AGS Thangamaligai — Store: Live Rates (Zustand)
 *
 * Manages live gold and silver rates with a dynamic background simulation.
 */

import { create } from 'zustand';
import type { CurrentRates } from '../features/home/types/home.types';

interface RateState {
  currentRates: CurrentRates;
  updateRates: (goldRate: number, silverRate: number) => void;
  fetchRates: () => Promise<void>;
  simulateFluctuation: () => void;
}

const initialRates: CurrentRates = {
  gold: {
    metal: 'GOLD',
    ratePerGram: 13860.0,
    unit: 'Per Gram',
    lastUpdatedAt: new Date().toISOString(),
  },
  silver: {
    metal: 'SILVER',
    ratePerGram: 270.0,
    unit: 'Per Gram',
    lastUpdatedAt: new Date().toISOString(),
  },
  lastUpdatedAt: new Date().toISOString(),
};

export const useRateStore = create<RateState>((set, get) => ({
  currentRates: initialRates,
  
  updateRates: (goldRate, silverRate) => {
    const now = new Date().toISOString();
    set({
      currentRates: {
        gold: {
          metal: 'GOLD',
          ratePerGram: Number(goldRate.toFixed(2)),
          unit: 'Per Gram',
          lastUpdatedAt: now,
        },
        silver: {
          metal: 'SILVER',
          ratePerGram: Number(silverRate.toFixed(2)),
          unit: 'Per Gram',
          lastUpdatedAt: now,
        },
        lastUpdatedAt: now,
      },
    });
  },

  fetchRates: async () => {
    // Simulating API fetch delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    // Let's slightly shift values on refresh/fetch
    const current = get().currentRates;
    const goldShift = (Math.random() - 0.5) * 20; // Shift gold by ±10
    const silverShift = (Math.random() - 0.5) * 2; // Shift silver by ±1
    get().updateRates(
      current.gold.ratePerGram + goldShift,
      current.silver.ratePerGram + silverShift
    );
  },

  simulateFluctuation: () => {
    const current = get().currentRates;
    // Micro fluctuation: Gold ±2, Silver ±0.15
    const goldShift = (Math.random() - 0.5) * 4;
    const silverShift = (Math.random() - 0.5) * 0.3;
    get().updateRates(
      current.gold.ratePerGram + goldShift,
      current.silver.ratePerGram + silverShift
    );
  },
}));
