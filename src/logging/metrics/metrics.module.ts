import { Module } from "@nestjs/common";
import { PrometheusModule } from "@willsoto/nestjs-prometheus";

import { CustomMetricsController } from "./metrics.controller";

@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
      },
      controller: CustomMetricsController,
    }),
  ],
})
export class MetricsModule {}
