// The only logger of the app. Nothing else writes to the console.
import { pino } from "pino";

import { config } from "./config.ts";

export const logger = pino({ level: config.LOG_LEVEL });
