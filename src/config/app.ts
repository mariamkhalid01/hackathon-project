export const config = {
  question: {
    seconds: 20,
  },
  scoring: {
    correct: 10,
    withHint: 5,
    /** Correct answers in a row before points are doubled. */
    runForDouble: 3,
  },
  review: {
    /** Days to wait after reaching each step. */
    stepDays: [1, 3, 7, 14, 30],
  },
  practice: {
    sessionLength: 10,
    maxReview: 20,
    /** Choices for the daily goal, in answers per day. */
    dailyGoals: [5, 10, 20],
    defaultDailyGoal: 10,
  },
  rewards: {
    /** Points for level 2. Every further level takes this many more than the last. */
    levelStep: 100,
    /** Bonus for the daily challenge. */
    challengePoints: 30,
  },
  detection: {
    /** Pause between two detection passes. Lower is snappier, higher saves battery. */
    intervalMs: 220,
    /** Predictions below this are ignored entirely. */
    minScore: 0.5,
    /** How many of the most recent passes are considered. */
    windowSize: 7,
    /** Passes in the window that must agree before we ask about an object. */
    requiredHits: 6,
    /** Overlap (IoU) between passes for a box to count as the same object. */
    minOverlap: 0.3,
    /** Passes without a handled object before we may ask about it again. */
    releaseAfterMisses: 5,
    /** Consecutive failures before detection is reported as broken. */
    maxFailures: 5,
  },
  storageKeys: {
    settings: 'deutsch-lens.settings',
    progress: 'deutsch-lens.progress',
  },
} as const;
