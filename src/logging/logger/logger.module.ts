import { Module } from "@nestjs/common";
import { LoggerModule as PinoLoggerModule } from "nestjs-pino";

import { config } from "@/config";

import type { FastifyRequest, FastifyReply } from "fastify";

const IGNORED_PATHS = ["/health", "/health/ready", "/metrics"];

@Module({
  imports: [
    PinoLoggerModule.forRoot({
      pinoHttp: {
        level: config.debug ? "debug" : "info",
        transport:
          config.env === "development"
            ? {
                target: "pino-pretty",
                options: {
                  colorize: true,
                  singleLine: true,
                },
              }
            : undefined,
        autoLogging: {
          ignore: (req) => {
            const request = req as unknown as FastifyRequest;
            const url = request.originalUrl ?? "";
            const path = url.split("?")[0];
            return IGNORED_PATHS.includes(path);
          },
        },
        serializers: {
          req(req: FastifyRequest) {
            return {
              id: req.id,
              method: req.method,
              url: req.url,
            };
          },
          res(res: FastifyReply) {
            return {
              statusCode: res.statusCode,
            };
          },
        },
      },
    }),
  ],
})
export class LoggerModule {}
