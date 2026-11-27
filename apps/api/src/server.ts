import "dotenv/config";
import { buildApp } from "./server-app.js";
import { env } from "./lib/env.js";

const startServer = async (): Promise<void> => {
  const app = await buildApp();

  try {
    await app.listen({ host: env.API_HOST, port: env.API_PORT });
  } catch (error) {
    app.log.error(error);
    process.exitCode = 1;
  }
};

await startServer();
