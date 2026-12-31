import type {Article} from '@/types/vocabulary';

// Written out in full so Tailwind can find the class names.
export const GENDER_BG: Record<Article, string> = {der: 'bg-der', die: 'bg-die', das: 'bg-das'};
export const GENDER_TEXT: Record<Article, string> = {der: 'text-der', die: 'text-die', das: 'text-das'};
export const GENDER_VAR: Record<Article, string> = {
  der: 'var(--color-der)',
  die: 'var(--color-die)',
  das: 'var(--color-das)',
};
