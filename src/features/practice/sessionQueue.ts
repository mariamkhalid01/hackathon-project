export interface SessionItem {
  wordId: string;
  /** True when the word was missed earlier in this session. */
  repeat: boolean;
}

export interface Session {
  /** Words of the first round, in order. */
  first: readonly string[];
  items: readonly SessionItem[];
  position: number;
  missed: readonly string[];
  /** Another go at words whose answers were shown a moment ago. */
  retry: boolean;
}

export function startSession(wordIds: readonly string[], retry = false): Session {
  return {first: wordIds, items: wordIds.map((wordId) => ({wordId, repeat: false})), position: 0, missed: [], retry};
}

/**
 * Words missed in the first round come round once more at the end. Only once:
 * a word that is still hard then is better met again on another day.
 */
export function answerCurrent(session: Session, correct: boolean): Session {
  const item = session.items[session.position];
  if (!item || correct || item.repeat) return session;
  return {
    ...session,
    items: [...session.items, {wordId: item.wordId, repeat: true}],
    missed: [...session.missed, item.wordId],
  };
}

export const advance = (session: Session): Session => ({...session, position: session.position + 1});
