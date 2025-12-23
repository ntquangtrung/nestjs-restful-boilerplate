import { SnakeNamingStrategy } from "typeorm-naming-strategies/snake-naming.strategy";

export const commonConfig = {
  app: {
    name: "nestjs-template",
    port: parseInt(process.env.PORT || "3000", 10),
  },
  databases: {
    namingStrategy: new SnakeNamingStrategy(),
  },
};
