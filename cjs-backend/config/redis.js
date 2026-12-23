import "dotenv/config";

import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 5) {
        return new Error("Redis reconnection limit reached");
      }

      return Math.min(retries * 500, 3000);
    },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis Error:", error.message);
});

redisClient.on("ready", () => {
  console.log("Redis is ready");
});

export default redisClient;
