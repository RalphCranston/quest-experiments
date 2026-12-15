// Shared module lifecycle & Hint-Requeue drill queue (matching Palacio de Español VR)

/**
 * Creates a shuffle-and-requeue drill queue.
 * - Normal correct answer -> advances permanently.
 * - Correct answer AFTER using a hint -> reinforces learning, then requeues 2 slots later
 *   so the learner must eventually answer without a hint to master the module.
 */
export function createDrillQueue(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  let queue = arr.map((item, idx) => ({ item, uid: idx }));
  const totalUnique = queue.length;
  const clearedUids = new Set();
  let hintedCurrent = false;

  return {
    totalUnique,
    get remainingCount() {
      return queue.length;
    },
    get clearedCount() {
      return clearedUids.size;
    },
    get isHinted() {
      return hintedCurrent;
    },
    current() {
      return queue[0] ? queue[0].item : null;
    },
    markHintUsed() {
      hintedCurrent = true;
    },
    submitAnswer(isCorrect) {
      if (!queue[0]) return { done: true, wasHinted: false };
      if (!isCorrect) return { done: false, correct: false, wasHinted: hintedCurrent };

      const entry = queue.shift();
      const wasHinted = hintedCurrent;
      hintedCurrent = false;

      if (wasHinted) {
        const insertAt = Math.min(2, queue.length);
        queue.splice(insertAt, 0, entry);
      } else {
        clearedUids.add(entry.uid);
      }

      return {
        done: queue.length === 0,
        correct: true,
        wasHinted,
      };
    },
  };
}
