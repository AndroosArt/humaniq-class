const LIMITS = {
    'tier_free': 50,
    'tier_pro': 500,
    'tier_max': 1000
};

// Simple in-memory store for MVP. 
// In production, use Redis.
const usageStore = {};

const getToday = () => new Date().toISOString().split('T')[0];

const checkRateLimit = (userId, tierId = 'tier_free') => {
    const today = getToday();

    if (!usageStore[userId]) {
        usageStore[userId] = { count: 0, date: today };
    }

    // Reset if new day
    if (usageStore[userId].date !== today) {
        usageStore[userId] = { count: 0, date: today };
    }

    const currentUsage = usageStore[userId].count;
    const limit = LIMITS[tierId] || LIMITS['tier_free'];

    if (currentUsage >= limit) {
        return {
            allowed: false,
            remaining: 0,
            limit
        };
    }

    // Increment usage
    usageStore[userId].count++;

    return {
        allowed: true,
        remaining: limit - usageStore[userId].count,
        limit
    };
};

module.exports = { checkRateLimit };
