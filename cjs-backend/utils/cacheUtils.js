
import redisClient from "../config/redis.js";

export const deleteCacheByPattern = async (pattern) => {
  try {
    if (!redisClient.isReady) return;

    let deletedCount = 0;

    for await (const batch of redisClient.scanIterator({
      MATCH: pattern,
      COUNT: 100,
    })) {
      const keys = Array.isArray(batch) ? batch : [batch];

      for (const key of keys) {
        if (typeof key === "string" && key.length > 0) {
          await redisClient.del(key);
          deletedCount++;
        }
      }
    }

    console.log(`Cache invalidated: ${deletedCount} keys deleted`);

  } catch (error) {
    console.error("Cache invalidation failed:", error.message);
  }
};
