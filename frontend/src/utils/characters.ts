import type {CharacterType, Race} from '@/types';
import {is2024Race} from './races';

/**
 * Resolves the D&D ruleset of a character. Stored character types win; summaries created
 * before the explicit field existed fall back to the race's source document.
 */
export function resolveDndSystem(
    races: Race[],
    characterType?: CharacterType,
    raceKey?: string,
): 'DND14' | 'DND24' {
  if (characterType === 'DND24') {
    return 'DND24';
  }
  if (characterType === 'DND14') {
    return 'DND14';
  }
  return is2024Race(races, raceKey ?? '') ? 'DND24' : 'DND14';
}
