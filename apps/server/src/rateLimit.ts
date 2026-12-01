export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  now?: () => number;
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly now: () => number;
  private nextSweep = -Infinity;

  constructor(private readonly options: RateLimitOptions) {
    if (!Number.isSafeInteger(options.windowMs) || options.windowMs < 1 ||
        !Number.isSafeInteger(options.maxRequests) || options.maxRequests < 1) {
      throw new RangeError("windowMs 和 maxRequests 必须是正整数");
    }
    this.now = options.now ?? Date.now;
  }

  /** 通过时登记本次请求，超限时返回离最早一次请求过期还需等待的整秒数。 */
  take(key: string): number | undefined {
    const now = this.now();
    const { windowMs, maxRequests } = this.options;
    const cutoff = now - windowMs;
    if (now >= this.nextSweep) {
      for (const [ip, times] of this.hits) {
        if (times[times.length - 1]! <= cutoff) this.hits.delete(ip);
      }
      this.nextSweep = now + windowMs;
    }
    const times = (this.hits.get(key) ?? []).filter(time => time > cutoff);
    if (times.length >= maxRequests) {
      return Math.max(1, Math.ceil((times[0]! - cutoff) / 1000));
    }
    times.push(now);
    this.hits.set(key, times);
    return undefined;
  }
}
