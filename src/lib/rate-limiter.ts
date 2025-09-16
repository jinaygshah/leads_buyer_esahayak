// Simple in-memory rate limiter
class RateLimiter {
  private requests: Map<string, { count: number; resetTime: number }> = new Map();
  private limit: number;
  private windowMs: number;

  constructor(limit: number = 10, windowMs: number = 60000) { // 10 requests per minute by default
    this.limit = limit;
    this.windowMs = windowMs;
  }

  check(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const userRequests = this.requests.get(identifier);

    if (!userRequests || now > userRequests.resetTime) {
      // First request or window has reset
      this.requests.set(identifier, {
        count: 1,
        resetTime: now + this.windowMs,
      });
      return { allowed: true, remaining: this.limit - 1, resetTime: now + this.windowMs };
    }

    if (userRequests.count >= this.limit) {
      return { 
        allowed: false, 
        remaining: 0, 
        resetTime: userRequests.resetTime 
      };
    }

    userRequests.count++;
    this.requests.set(identifier, userRequests);

    return { 
      allowed: true, 
      remaining: this.limit - userRequests.count, 
      resetTime: userRequests.resetTime 
    };
  }

  // Clean up old entries periodically
  cleanup() {
    const now = Date.now();
    for (const [key, value] of this.requests.entries()) {
      if (now > value.resetTime) {
        this.requests.delete(key);
      }
    }
  }
}

export const createRateLimiter = new RateLimiter(10, 60000); // 10 requests per minute
export const updateRateLimiter = new RateLimiter(20, 60000); // 20 updates per minute

// Cleanup every 5 minutes
setInterval(() => {
  createRateLimiter.cleanup();
  updateRateLimiter.cleanup();
}, 5 * 60 * 1000);