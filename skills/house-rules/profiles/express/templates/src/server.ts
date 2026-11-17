// Starts the HTTP server and stops it cleanly.
import { createApp } from "./app.ts";
import { config } from "./core/config.ts";
import { logger } from "./core/logger.ts";

const server = createApp().listen(config.PORT, () => {
  logger.info(`listening on port ${config.PORT}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
