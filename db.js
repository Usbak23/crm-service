const mongoose = require("mongoose");
const config = require("./config");

let conn = null;
async function connectMongo() {
  if (conn == null) {
    conn = await mongoose
      .connect(config.mongoDbUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        useCreateIndex: true,
        useFindAndModify: false,
        poolSize: config.mongoDbConnectionPool,
      })
      .then(() => mongoose);

    await conn;
  }
  return conn;
}

connectMongo();
