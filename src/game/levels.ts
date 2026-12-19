import { LevelConfig } from './types';

export const MAX_LEVEL = 50;

export interface SectorMeta {
  index: number;
  name: string;
  nameHi: string;
  rangeLabel: string;
  startLevel: number;
  endLevel: number;
  nebulaTintA: string;
  nebulaTintB: string;
  accentHex: string;
}

export const SECTORS: SectorMeta[] = [
  {
    index: 0,
    name: 'Outer Rim',
    nameHi: 'बाहरी कक्षा',
    rangeLabel: '1–10',
    startLevel: 1,
    endLevel: 10,
    nebulaTintA: 'rgba(37, 99, 235, 0.13)',
    nebulaTintB: 'rgba(6, 182, 212, 0.10)',
    accentHex: '#22d3ee',
  },
  {
    index: 1,
    name: 'Ion Nebula',
    nameHi: 'आयन निहारिका',
    rangeLabel: '11–20',
    startLevel: 11,
    endLevel: 20,
    nebulaTintA: 'rgba(59, 130, 246, 0.15)',
    nebulaTintB: 'rgba(99, 102, 241, 0.13)',
    accentHex: '#60a5fa',
  },
  {
    index: 2,
    name: 'Void Belt',
    nameHi: 'शून्य पट्टी',
    rangeLabel: '21–30',
    startLevel: 21,
    endLevel: 30,
    nebulaTintA: 'rgba(147, 51, 234, 0.15)',
    nebulaTintB: 'rgba(59, 130, 246, 0.11)',
    accentHex: '#c084fc',
  },
  {
    index: 3,
    name: 'Solar Rift',
    nameHi: 'सौर दरार',
    rangeLabel: '31–40',
    startLevel: 31,
    endLevel: 40,
    nebulaTintA: 'rgba(217, 119, 6, 0.12)',
    nebulaTintB: 'rgba(147, 51, 234, 0.14)',
    accentHex: '#fbbf24',
  },
  {
    index: 4,
    name: 'Nova Core',
    nameHi: 'नोवा केंद्र',
    rangeLabel: '41–50',
    startLevel: 41,
    endLevel: 50,
    nebulaTintA: 'rgba(225, 29, 72, 0.13)',
    nebulaTintB: 'rgba(14, 165, 233, 0.14)',
    accentHex: '#fb7185',
  },
];

export function getSectorForLevel(level: number): SectorMeta {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const idx = Math.min(SECTORS.length - 1, Math.floor((clamped - 1) / 10));
  return SECTORS[idx];
}

export function getLevelConfig(level: number, isKids: boolean): LevelConfig {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const sector = getSectorForLevel(lv);
  const progress = (lv - 1) / (MAX_LEVEL - 1); // 0 -> 1

  // Boss appears every 5th level + final Level 50 boss
  const bossLevel = !isKids && lv % 5 === 0;

  if (isKids) {
    return {
      level: lv,
      sectorIndex: sector.index,
      sectorName: sector.name,
      sectorNameHi: sector.nameHi,
      targetKills: 5 + Math.min(10, Math.floor(lv / 4)),
      maxActive: Math.min(4, 2 + Math.floor(lv / 10)),
      spawnInterval: Math.max(1.4, 3.0 - progress * 1.4),
      speedMult: 0.6 + progress * 0.45,
      bossLevel: false,
      nebulaTintA: sector.nebulaTintA,
      nebulaTintB: sector.nebulaTintB,
      accentHex: '#4ade80',
    };
  }

  return {
    level: lv,
    sectorIndex: sector.index,
    sectorName: sector.name,
    sectorNameHi: sector.nameHi,
    targetKills: 7 + Math.floor(lv * 0.36) + (bossLevel ? 2 : 0),
    maxActive: Math.min(8, 3 + Math.floor(lv / 7)),
    spawnInterval: Math.max(0.68, 2.25 - progress * 1.5),
    speedMult: 0.9 + progress * 1.18,
    bossLevel,
    nebulaTintA: sector.nebulaTintA,
    nebulaTintB: sector.nebulaTintB,
    accentHex: sector.accentHex,
  };
}
