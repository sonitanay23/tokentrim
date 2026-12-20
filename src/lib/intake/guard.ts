/**
 * Abuse protection for the LLM endpoint. Both counters live in server memory: simple,
 * no extra service, but each server instance has its own copy and they reset on
 * redeploy. That's why the spend cap is set well under the $5 limit, and why the
 * provider-side budget (see ARCHITECTURE.md) is the final backstop.
 */

export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records a request for this key and returns false if it is over the limit. */
  allow(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}

const utcDay = (now: number) => new Date(now).toISOString().slice(0, 10);

export class DailySpendCap {
  private day = "";
  private spent = 0;

  constructor(private readonly capUsd: number) {}

  private roll(now: number) {
    const d = utcDay(now);
    if (d !== this.day) {
      this.day = d;
      this.spent = 0;
    }
  }

  /** Can we afford a call that might cost up to `worstCaseUsd`? */
  canSpend(worstCaseUsd: number, now = Date.now()): boolean {
    this.roll(now);
    return this.spent + worstCaseUsd <= this.capUsd;
  }

  record(costUsd: number, now = Date.now()): void {
    this.roll(now);
    this.spent += costUsd;
  }

  spentToday(now = Date.now()): number {
    this.roll(now);
    return this.spent;
  }
}
