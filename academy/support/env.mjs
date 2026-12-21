export const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8010';
export const databaseURL =
    process.env.DATABASE_URL || 'postgresql://qa:qa_local_only@127.0.0.1:55432/qa_shop';
export const redisURL = process.env.REDIS_URL || 'redis://127.0.0.1:56379/0';
