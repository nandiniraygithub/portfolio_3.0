/**
 * In-memory sliding window. Resets when the server restarts.
 * `limit(key)` returns true once a key has used up its allowance.
 */
export function createLimiter(max, windowMs) {
  const hits = new Map();

  return (key) => {
    const now = Date.now();
    const fresh = (times) => times.filter((t) => now - t < windowMs);
    const recent = fresh(hits.get(key) ?? []);
    const limited = recent.length >= max;
    if (!limited) recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (!fresh(v).length) hits.delete(k);
    }
    return limited;
  };
}
