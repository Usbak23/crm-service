var redis = require("redis");
var config = require("../config");

module.exports = redis.createClient(config.redisPort, config.redisHost);
