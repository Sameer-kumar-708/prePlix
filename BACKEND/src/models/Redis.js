const { createClient } = require("redis");
require("dotenv").config();

// const { createClient } = require("redis");

const redisClient = createClient({
  username: "default",
  password: process.env.REDIS_PASS,
  socket: {
    host: "redis-17107.c301.ap-south-1-1.ec2.cloud.redislabs.com",
    port: 17107,
  },
});
module.exports = redisClient;
