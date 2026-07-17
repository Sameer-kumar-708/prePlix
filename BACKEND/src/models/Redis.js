// const { createClient } = require("redis");
// require("dotenv").config();

// // const { createClient } = require("redis");

// const redisClient = createClient({
//   username: "default",
//   password: process.env.REDIS_PASS,
//   socket: {
//     host: "redis-17107.c301.ap-south-1-1.ec2.cloud.redislabs.com",
//     port: 17107,
//   },
// });
// module.exports = redisClient;

const { Redis } = require("@upstash/redis");
require("dotenv").config();

const redisClient = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

module.exports = redisClient;
