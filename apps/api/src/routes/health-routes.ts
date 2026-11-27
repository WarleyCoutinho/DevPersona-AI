import type { FastifyPluginAsync } from "fastify";
import { type ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";

const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("devpersona-api"),
});

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/health",
    schema: {
      tags: ["System"],
      summary: "Check local API health",
      response: { 200: healthResponseSchema },
    },
    handler: async (_request, reply) => reply.code(200).send({
      status: "ok",
      service: "devpersona-api",
    }),
  });
};
