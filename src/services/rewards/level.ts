import {config} from '@/config/app';

export interface Level {
  level: number;
  /** Points collected since this level began. */
  into: number;
  /** Points between this level and the next one. */
  size: number;
}

/** Points at which a level begins. Each level is one step longer than the one before. */
export const levelStart = (level: number): number => (config.rewards.levelStep * level * (level - 1)) / 2;

export function levelFor(points: number): Level {
  let level = 1;
  while (points >= levelStart(level + 1)) level += 1;
  const start = levelStart(level);
  return {level, into: points - start, size: levelStart(level + 1) - start};
}
