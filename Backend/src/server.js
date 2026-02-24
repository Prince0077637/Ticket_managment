const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");
const ensureRoles = require("./seed/ensureRoles");

const start = async () => {
  await connectDb();
  await ensureRoles();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
