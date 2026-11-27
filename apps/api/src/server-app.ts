import Fastify, { type FastifyInstance } from "fastify";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import { healthRoutes } from "./routes/health-routes.js";

export const buildApp = async (): Promise<FastifyInstance> => {
  const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? "info" } });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  await app.register(healthRoutes);
  return app;
};
