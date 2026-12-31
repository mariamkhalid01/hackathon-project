import {today} from '@/lib/day';
import {currentChallenge, isChallengeDone, type Challenge} from '@/services/rewards/challenge';
import {allWords} from '@/services/vocabulary/vocabulary';
import {useProgress} from '@/store/progress';

export function useChallenge(): Challenge & {done: boolean} {
  const saved = useProgress((state) => state.challenge);
  const words = useProgress((state) => state.words);
  const challenge = currentChallenge(saved, today(), words, allWords().length);
  return {...challenge, done: isChallengeDone(challenge)};
}
