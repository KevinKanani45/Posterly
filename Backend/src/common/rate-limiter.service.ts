export class RateLimiterService {
    private static readonly limits = new Map<string, { count: number; resetTime: number }>();
    private static readonly MAX_GENERATIONS = 10;
    private static readonly WINDOW_MS = 60 * 60 * 1000; // 1 hour

    static async checkRateLimit(userId: string): Promise<boolean> {
        const now = Date.now();
        const userLimit = this.limits.get(userId);

        if (!userLimit || now > userLimit.resetTime) {
            this.limits.set(userId, { count: 0, resetTime: now + this.WINDOW_MS });
            return true;
        }

        return userLimit.count < this.MAX_GENERATIONS;
    }

    static async incrementCounter(userId: string): Promise<void> {
        const userLimit = this.limits.get(userId);
        if (userLimit) {
            userLimit.count += 1;
        }
    }

    static async getRemainingGenerations(userId: string): Promise<number> {
        const now = Date.now();
        const userLimit = this.limits.get(userId);

        if (!userLimit || now > userLimit.resetTime) {
            return this.MAX_GENERATIONS;
        }

        return Math.max(0, this.MAX_GENERATIONS - userLimit.count);
    }
}
