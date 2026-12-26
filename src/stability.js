// A result counts as "stable" when the AI sees the same confident label in two scans in a row.
// It goes away again after two scans in a row without a confident label.
// This stops the word bubble from flickering.
export function createStabilizer() {
  let last = null;
  let stable = null;
  return {
    push(label) {
      const previous = last;
      last = label;
      if (label && label === previous) {
        stable = label;
      } else if (!label && !previous) {
        stable = null;
      }
      return stable;
    },
    reset() {
      last = null;
      stable = null;
    },
  };
}
