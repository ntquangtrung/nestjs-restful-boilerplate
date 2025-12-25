import type { FastifyRequest } from "fastify";

declare global {
  type FastifyRequestWithContext<T extends Record<string, unknown> = Record<string, unknown>> =
    FastifyRequest & T;
}
