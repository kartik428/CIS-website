
import redisClient from "../config/redis.js";

const cacheMiddleware = (ttl = 300, keyPrefix = "cache") => {
  return async (req, res, next) => {
    // Cache only GET requests
    // if (req.method !== "GET") {
    //   return next();
    // }
    // -----------------change this later to stop bypass
    return next();

    // Skip caching if Redis is unavailable
    if (!redisClient.isReady) {
      return next();
    }

    const cacheKey = `${keyPrefix}:${req.originalUrl}`;

    try {
      // Check Redis cache
      const cachedData = await redisClient.get(cacheKey);

      if (cachedData) {
        console.log(`Cache HIT: ${cacheKey}`);

        return res.json(JSON.parse(cachedData));
      }

      console.log(`Cache MISS: ${cacheKey}`);

      // Store original res.json method
      const originalJson = res.json.bind(res);

      // Intercept response before sending
      res.json = (data) => {
        if (res.statusCode >= 200 && res.statusCode < 300 && redisClient.isReady) {
          redisClient
            .set(cacheKey, JSON.stringify(data), {
              EX: ttl,
            })
            .catch((error) => {
              console.error("Redis cache save failed:", error.message);
            });
        }

        return originalJson(data);
      };

      next();

    } catch (error) {
      console.error("Redis cache read failed:", error.message);
      next();
    }
  };
};

export default cacheMiddleware;
