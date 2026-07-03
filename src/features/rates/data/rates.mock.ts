/**
 * AGS Thangamaligai — Feature: Rates — Mock Data
 * High-fidelity rates data for the past 30 days (June 2026).
 */

import { RateHistory, RateTrend, MetalType } from '@/types';

// Helper to construct dates relative to the current date
function createDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysOffset);
  return d.toISOString();
}

// ─── 30 Days of Gold Rates (June 2026) ─────────────────────────────────────────

export const mockGoldHistory: RateHistory[] = [
  {
    id: 'gold-h-0',
    metal: MetalType.GOLD,
    date: createDateOffset(0),
    ratePerGram: 13860,
    openRate: 13800,
    highRate: 13910,
    lowRate: 13780,
    change: 60,
    changePercent: 0.43,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-1',
    metal: MetalType.GOLD,
    date: createDateOffset(1),
    ratePerGram: 13800,
    openRate: 13850,
    highRate: 13880,
    lowRate: 13760,
    change: -50,
    changePercent: -0.36,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-2',
    metal: MetalType.GOLD,
    date: createDateOffset(2),
    ratePerGram: 13850,
    openRate: 13790,
    highRate: 13870,
    lowRate: 13750,
    change: 60,
    changePercent: 0.44,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-3',
    metal: MetalType.GOLD,
    date: createDateOffset(3),
    ratePerGram: 13790,
    openRate: 13790,
    highRate: 13820,
    lowRate: 13730,
    change: 0,
    changePercent: 0.0,
    trend: RateTrend.FLAT,
  },
  {
    id: 'gold-h-4',
    metal: MetalType.GOLD,
    date: createDateOffset(4),
    ratePerGram: 13790,
    openRate: 13750,
    highRate: 13810,
    lowRate: 13700,
    change: 40,
    changePercent: 0.29,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-5',
    metal: MetalType.GOLD,
    date: createDateOffset(5),
    ratePerGram: 13750,
    openRate: 13700,
    highRate: 13780,
    lowRate: 13660,
    change: 50,
    changePercent: 0.36,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-6',
    metal: MetalType.GOLD,
    date: createDateOffset(6),
    ratePerGram: 13700,
    openRate: 13720,
    highRate: 13750,
    lowRate: 13650,
    change: -20,
    changePercent: -0.15,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-7',
    metal: MetalType.GOLD,
    date: createDateOffset(7),
    ratePerGram: 13720,
    openRate: 13680,
    highRate: 13740,
    lowRate: 13620,
    change: 40,
    changePercent: 0.29,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-8',
    metal: MetalType.GOLD,
    date: createDateOffset(8),
    ratePerGram: 13680,
    openRate: 13710,
    highRate: 13730,
    lowRate: 13640,
    change: -30,
    changePercent: -0.22,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-9',
    metal: MetalType.GOLD,
    date: createDateOffset(9),
    ratePerGram: 13710,
    openRate: 13660,
    highRate: 13740,
    lowRate: 13620,
    change: 50,
    changePercent: 0.37,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-10',
    metal: MetalType.GOLD,
    date: createDateOffset(10),
    ratePerGram: 13660,
    openRate: 13630,
    highRate: 13690,
    lowRate: 13580,
    change: 30,
    changePercent: 0.22,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-11',
    metal: MetalType.GOLD,
    date: createDateOffset(11),
    ratePerGram: 13630,
    openRate: 13650,
    highRate: 13680,
    lowRate: 13590,
    change: -20,
    changePercent: -0.15,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-12',
    metal: MetalType.GOLD,
    date: createDateOffset(12),
    ratePerGram: 13650,
    openRate: 13600,
    highRate: 13670,
    lowRate: 13550,
    change: 50,
    changePercent: 0.37,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-13',
    metal: MetalType.GOLD,
    date: createDateOffset(13),
    ratePerGram: 13600,
    openRate: 13570,
    highRate: 13620,
    lowRate: 13520,
    change: 30,
    changePercent: 0.22,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-14',
    metal: MetalType.GOLD,
    date: createDateOffset(14),
    ratePerGram: 13570,
    openRate: 13540,
    highRate: 13590,
    lowRate: 13500,
    change: 30,
    changePercent: 0.22,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-15',
    metal: MetalType.GOLD,
    date: createDateOffset(15),
    ratePerGram: 13540,
    openRate: 13560,
    highRate: 13580,
    lowRate: 13480,
    change: -20,
    changePercent: -0.15,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-16',
    metal: MetalType.GOLD,
    date: createDateOffset(16),
    ratePerGram: 13560,
    openRate: 13500,
    highRate: 13580,
    lowRate: 13460,
    change: 60,
    changePercent: 0.44,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-17',
    metal: MetalType.GOLD,
    date: createDateOffset(17),
    ratePerGram: 13500,
    openRate: 13520,
    highRate: 13540,
    lowRate: 13450,
    change: -20,
    changePercent: -0.15,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-18',
    metal: MetalType.GOLD,
    date: createDateOffset(18),
    ratePerGram: 13520,
    openRate: 13480,
    highRate: 13550,
    lowRate: 13440,
    change: 40,
    changePercent: 0.3,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-19',
    metal: MetalType.GOLD,
    date: createDateOffset(19),
    ratePerGram: 13480,
    openRate: 13420,
    highRate: 13500,
    lowRate: 13390,
    change: 60,
    changePercent: 0.45,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-20',
    metal: MetalType.GOLD,
    date: createDateOffset(20),
    ratePerGram: 13420,
    openRate: 13450,
    highRate: 13480,
    lowRate: 13370,
    change: -30,
    changePercent: -0.22,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-21',
    metal: MetalType.GOLD,
    date: createDateOffset(21),
    ratePerGram: 13450,
    openRate: 13400,
    highRate: 13470,
    lowRate: 13350,
    change: 50,
    changePercent: 0.37,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-22',
    metal: MetalType.GOLD,
    date: createDateOffset(22),
    ratePerGram: 13400,
    openRate: 13430,
    highRate: 13450,
    lowRate: 13360,
    change: -30,
    changePercent: -0.22,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-23',
    metal: MetalType.GOLD,
    date: createDateOffset(23),
    ratePerGram: 13430,
    openRate: 13390,
    highRate: 13460,
    lowRate: 13340,
    change: 40,
    changePercent: 0.3,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-24',
    metal: MetalType.GOLD,
    date: createDateOffset(24),
    ratePerGram: 13390,
    openRate: 13360,
    highRate: 13410,
    lowRate: 13320,
    change: 30,
    changePercent: 0.22,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-25',
    metal: MetalType.GOLD,
    date: createDateOffset(25),
    ratePerGram: 13360,
    openRate: 13380,
    highRate: 13400,
    lowRate: 13300,
    change: -20,
    changePercent: -0.15,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-26',
    metal: MetalType.GOLD,
    date: createDateOffset(26),
    ratePerGram: 13380,
    openRate: 13340,
    highRate: 13400,
    lowRate: 13290,
    change: 40,
    changePercent: 0.3,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-27',
    metal: MetalType.GOLD,
    date: createDateOffset(27),
    ratePerGram: 13340,
    openRate: 13310,
    highRate: 13360,
    lowRate: 13260,
    change: 30,
    changePercent: 0.23,
    trend: RateTrend.UP,
  },
  {
    id: 'gold-h-28',
    metal: MetalType.GOLD,
    date: createDateOffset(28),
    ratePerGram: 13310,
    openRate: 13350,
    highRate: 13380,
    lowRate: 13260,
    change: -40,
    changePercent: -0.3,
    trend: RateTrend.DOWN,
  },
  {
    id: 'gold-h-29',
    metal: MetalType.GOLD,
    date: createDateOffset(29),
    ratePerGram: 13350,
    openRate: 13300,
    highRate: 13390,
    lowRate: 13250,
    change: 50,
    changePercent: 0.38,
    trend: RateTrend.UP,
  },
];

// ─── 30 Days of Silver Rates (June 2026) ───────────────────────────────────────

export const mockSilverHistory: RateHistory[] = mockGoldHistory.map((gh, index) => {
  // Let's divide gold values by 50 to get high-fidelity silver values (~270 per gram)
  const silverRate = parseFloat((gh.ratePerGram / 51.3).toFixed(2));
  const changeValue = parseFloat((gh.change / 51.3).toFixed(2));
  const changePercent = parseFloat(gh.changePercent.toFixed(2));
  const openRate = parseFloat(((gh.openRate || 0) / 51.3).toFixed(2));
  const highRate = parseFloat(((gh.highRate || 0) / 51.3).toFixed(2));
  const lowRate = parseFloat(((gh.lowRate || 0) / 51.3).toFixed(2));

  return {
    id: `silver-h-${index}`,
    metal: MetalType.SILVER,
    date: gh.date,
    ratePerGram: silverRate,
    openRate,
    highRate,
    lowRate,
    change: changeValue,
    changePercent,
    trend: gh.trend,
  };
});

// ─── 6 Months (180 Days) of Gold Rates ─────────────────────────────────────────
export const mockGoldHistory6M: RateHistory[] = Array.from({ length: 180 }, (_, i) => {
  const baseRate = 13860;
  // Dynamic wave trend so the chart looks organic and premium
  const wave = Math.sin(i / 15) * 600 - (i * 12);
  const noise = Math.cos(i * 1.5) * 80;
  const rate = Math.round(baseRate + wave + noise);
  const date = createDateOffset(i);
  const change = Math.round(Math.cos(i) * 50);
  const changePercent = parseFloat((change / rate * 100).toFixed(2));
  const trend = change > 0 ? RateTrend.UP : change < 0 ? RateTrend.DOWN : RateTrend.FLAT;

  return {
    id: `gold-h-6m-${i}`,
    metal: MetalType.GOLD,
    date,
    ratePerGram: rate,
    openRate: rate - change,
    highRate: rate + Math.abs(change) + 20,
    lowRate: rate - Math.abs(change) - 20,
    change,
    changePercent,
    trend,
  };
});

// ─── 6 Months (180 Days) of Silver Rates ───────────────────────────────────────
export const mockSilverHistory6M: RateHistory[] = mockGoldHistory6M.map((gh, index) => {
  const silverRate = parseFloat((gh.ratePerGram / 51.3).toFixed(2));
  const changeValue = parseFloat((gh.change / 51.3).toFixed(2));
  const changePercent = parseFloat(gh.changePercent.toFixed(2));
  const openRate = parseFloat(((gh.openRate || 0) / 51.3).toFixed(2));
  const highRate = parseFloat(((gh.highRate || 0) / 51.3).toFixed(2));
  const lowRate = parseFloat(((gh.lowRate || 0) / 51.3).toFixed(2));

  return {
    id: `silver-h-6m-${index}`,
    metal: MetalType.SILVER,
    date: gh.date,
    ratePerGram: silverRate,
    openRate,
    highRate,
    lowRate,
    change: changeValue,
    changePercent,
    trend: gh.trend,
  };
});
